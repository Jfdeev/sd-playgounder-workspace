'use client';

import { useState, type ChangeEvent } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Trash2, X } from 'lucide-react';
import type { EdgeKind } from '@sdp/engine';
import { getReferenceArchitecture, type PresetNode, type ReferenceArchitecture } from '@sdp/knowledge';
import { useCanvasStore, type CanvasEdge } from '@/stores/canvas-store';
import { MOBILE_SHEET } from '@/components/ui/mobile-sheet';
import { COMPONENT_UI, CLIENT_UI, EDGE_KIND_UI } from '@/lib/canvas-ui-catalog';
import { getAllowedTargets } from '@/lib/connection-rules';
import { parseReplicasInput } from '@/lib/replicas-input';
import { SourceLink } from './reference-architectures-menu';

const ALL_EDGE_KINDS = Object.keys(EDGE_KIND_UI) as EdgeKind[];

/**
 * Painel de configuração do nó OU aresta selecionada (FR-005/FR-003) — limitado aos campos que o
 * engine efetivamente lê: réplicas e taxa de acerto de cache por nó (nada pro nó Cliente, FR-006,
 * não é configurável); tipo e peso por aresta.
 *
 * FR-014: impede confirmar um valor de réplicas inválido (< 1 ou não-numérico) diretamente no
 * campo — o valor só é aplicado à store quando é um inteiro válido ≥ 1.
 */
export function ConfigPanel() {
  const selectedNodeId = useCanvasStore((s) => s.selectedNodeId);
  const selectedEdgeId = useCanvasStore((s) => s.selectedEdgeId);
  const node = useCanvasStore((s) => s.nodes.find((n) => n.id === s.selectedNodeId));
  const edge = useCanvasStore((s) => s.edges.find((e) => e.id === s.selectedEdgeId));
  const updateNodeConfig = useCanvasStore((s) => s.updateNodeConfig);
  const loadedPresetId = useCanvasStore((s) => s.loadedPresetId);

  if (selectedEdgeId && edge) {
    return <EdgeConfigPanel edgeId={selectedEdgeId} edge={edge} />;
  }

  if (!selectedNodeId || !node) {
    return (
      <aside className="w-64 max-lg:hidden shrink-0 border-l border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-500">
        Selecione um nó ou uma aresta no canvas para configurá-lo(a).
      </aside>
    );
  }

  if (node.data.kind === 'client') {
    const clientUi = CLIENT_UI[node.data.variant];
    return (
      <aside className={`w-64 shrink-0 border-l border-zinc-800 bg-zinc-950 p-4 ${MOBILE_SHEET}`}>
      <CloseSheetButton />
        <h2 className="mb-1 text-sm font-semibold text-zinc-200">{clientUi.label}</h2>
        <p className="mb-3 text-xs text-zinc-500">{clientUi.description}</p>
        <ConnectivityHint kind="client" />
        <DeleteNodeButton nodeId={selectedNodeId} />
      </aside>
    );
  }

  function handleCacheHitRateChange(event: ChangeEvent<HTMLInputElement>) {
    const percent = Number(event.target.value);
    if (Number.isFinite(percent)) {
      updateNodeConfig(selectedNodeId!, { cacheHitRate: Math.min(100, Math.max(0, percent)) / 100 });
    }
  }

  const componentUi = COMPONENT_UI[node.data.componentType];
  // M2.5: só nós que vieram do preset carregado têm explicação — nó adicionado pelo usuário (id fora
  // do preset) não mostra nada, nunca uma explicação inventada.
  const preset = loadedPresetId ? getReferenceArchitecture(loadedPresetId) : undefined;
  const presetNode = preset?.nodes.find((n) => n.id === selectedNodeId);

  return (
    <aside className={`w-64 shrink-0 overflow-y-auto border-l border-zinc-800 bg-zinc-950 p-4 ${MOBILE_SHEET}`}>
      <CloseSheetButton />
      <h2 className="mb-1 text-sm font-semibold text-zinc-200">{componentUi.label}</h2>
      <p className="mb-3 text-xs text-zinc-500">{componentUi.description}</p>

      {preset && presetNode && <PresetNodeExplanation preset={preset} node={presetNode} />}

      {/* `key` recria o campo a cada nó selecionado: o texto digitado num nó não vaza pro próximo. */}
      <ReplicasField
        key={selectedNodeId}
        replicas={node.data.replicas}
        illustrative={presetNode?.replicasIllustrative === true}
        onValidChange={(replicas) => updateNodeConfig(selectedNodeId, { replicas })}
      />

      {node.data.componentType === 'cache' && (
        <>
          <label className="mt-4 mb-1 block text-xs font-medium text-zinc-400" htmlFor="cache-hit-rate-input">
            Taxa de acerto esperada (%)
          </label>
          <input
            id="cache-hit-rate-input"
            type="number"
            min={0}
            max={100}
            step={1}
            inputMode="numeric"
            value={Math.round((node.data.cacheHitRate ?? 0) * 100)}
            onChange={handleCacheHitRateChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500"
          />
        </>
      )}

      <ConnectivityHint kind={node.data.componentType} />
      <DeleteNodeButton nodeId={selectedNodeId} />
    </aside>
  );
}

/**
 * FR-014: guarda o texto digitado (que pode estar temporariamente inválido, ex.: campo vazio) e só
 * repassa à store um inteiro válido ≥ 1.
 */
function ReplicasField({
  replicas,
  illustrative,
  onValidChange,
}: {
  replicas: number;
  illustrative: boolean;
  onValidChange: (replicas: number) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  const currentText = text ?? String(replicas);
  const isValid = parseReplicasInput(currentText) !== null;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setText(event.target.value);
    const parsed = parseReplicasInput(event.target.value);
    if (parsed !== null) onValidChange(parsed);
  }

  return (
    <>
      <label className="mb-1 block text-xs font-medium text-zinc-400" htmlFor="replicas-input">
        Réplicas
        {illustrative && <span className="ml-1 font-normal text-amber-300/80">(ilustrativas)</span>}
      </label>
      <input
        id="replicas-input"
        type="number"
        min={1}
        step={1}
        inputMode="numeric"
        value={currentText}
        onChange={handleChange}
        aria-invalid={!isValid}
        className={`w-full rounded-lg border bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500 ${
          isValid ? 'border-zinc-700' : 'border-red-500'
        }`}
      />
      {!isValid && <p className="mt-1 text-xs text-red-400">Informe um número inteiro maior ou igual a 1.</p>}
    </>
  );
}

/**
 * M2.5 (US2/US3): por que este componente está na arquitetura de referência carregada — texto e
 * fontes do próprio preset (dado versionado, sem LLM). Também diz quando o tipo do catálogo é só uma
 * aproximação do componente real e de onde vem o número de réplicas quando não é ilustrativo.
 */
function PresetNodeExplanation({ preset, node }: { preset: ReferenceArchitecture; node: PresetNode }) {
  const sourceById = new Map(preset.sources.map((source) => [source.id, source]));
  const replicasSource = node.replicasSourceId ? sourceById.get(node.replicasSourceId) : undefined;

  return (
    <div className="mb-4 rounded-lg border border-violet-500/30 bg-violet-500/5 p-3 text-xs text-zinc-300">
      <p className="mb-1 font-semibold text-violet-300">
        Por que está aqui · {preset.company} — {node.label}
      </p>
      <p>{node.explanation.text}</p>
      {node.approximation && <p className="mt-2 text-amber-300/80">{node.approximation}</p>}
      <ul className="mt-2 space-y-1">
        {node.explanation.sourceIds.map((id) => {
          const source = sourceById.get(id);
          return source ? (
            <li key={id}>
              <SourceLink title={source.title} publisher={source.publisher} url={source.url} />
            </li>
          ) : null;
        })}
      </ul>
      {replicasSource && (
        <p className="mt-2 text-zinc-500">
          Réplicas segundo: <SourceLink title={replicasSource.title} publisher={replicasSource.publisher} url={replicasSource.url} />
        </p>
      )}
    </div>
  );
}

/** Só na folha do celular: desmarca o nó ou a aresta, o que fecha o painel. */
function CloseSheetButton() {
  const selectNode = useCanvasStore((s) => s.selectNode);
  return (
    <button
      type="button"
      onClick={() => selectNode(null)}
      aria-label="Fechar configuração"
      className="float-right -mt-2 -mr-2 rounded-md p-2 text-zinc-400 hover:bg-zinc-800 lg:hidden"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}

/**
 * Mostra pra que tipos de componente o nó selecionado pode se conectar (connection-rules.ts) —
 * ajuda a entender por que uma tentativa de ligação foi recusada no canvas (`isValidConnection`),
 * sem precisar adivinhar a regra.
 */
function ConnectivityHint({ kind }: { kind: Parameters<typeof getAllowedTargets>[0] }) {
  const allowedTargets = getAllowedTargets(kind);

  return (
    <p className="mt-4 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
      {allowedTargets.length === 0 ? (
        'Não inicia conexões — só recebe.'
      ) : (
        <>Conecta a: {allowedTargets.map((type) => COMPONENT_UI[type].label).join(', ')}.</>
      )}
    </p>
  );
}

/**
 * Exclui o nó selecionado — afordância explícita no painel, complementar (não substitui) o
 * atalho de teclado já suportado nativamente pelo React Flow (Backspace/Delete com o nó
 * focado, FR-015/RNF-8). Usa `deleteElements`, a mesma API que o atalho de teclado usa por
 * baixo dos panos — remove o nó E qualquer aresta conectada a ele, sem duplicar essa lógica de
 * conectividade aqui.
 */
function DeleteNodeButton({ nodeId }: { nodeId: string }) {
  const { deleteElements } = useReactFlow();
  const selectNode = useCanvasStore((s) => s.selectNode);

  async function handleDelete() {
    await deleteElements({ nodes: [{ id: nodeId }] });
    selectNode(null);
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-1.5 text-sm font-medium text-red-400 transition hover:border-red-700 hover:bg-red-950/60"
    >
      <Trash2 className="size-4" aria-hidden />
      Excluir componente
    </button>
  );
}

/**
 * Painel de configuração da aresta selecionada — fecha o gap de FR-003/FR-004: até aqui não havia
 * NENHUM jeito de trocar o tipo de uma aresta depois de criada (toda conexão nascia — e ficava
 * pra sempre — `kind: 'read'`, DEFAULT_NEW_EDGE_DATA em canvas-store.ts) nem de definir/limpar um
 * peso explícito.
 */
function EdgeConfigPanel({ edgeId, edge }: { edgeId: string; edge: CanvasEdge }) {
  const updateEdgeConfig = useCanvasStore((s) => s.updateEdgeConfig);
  const clearEdgeWeight = useCanvasStore((s) => s.clearEdgeWeight);

  const kind = edge.data?.kind ?? 'read';
  const weight = edge.data?.weight;

  function handleWeightChange(event: ChangeEvent<HTMLInputElement>) {
    const parsed = Number(event.target.value);
    if (event.target.value !== '' && Number.isFinite(parsed) && parsed >= 0) {
      updateEdgeConfig(edgeId, { weight: parsed });
    }
  }

  return (
    <aside className={`w-64 shrink-0 border-l border-zinc-800 bg-zinc-950 p-4 ${MOBILE_SHEET}`}>
      <CloseSheetButton />
      <h2 className="mb-3 text-sm font-semibold text-zinc-200">Aresta</h2>

      <label className="mb-1 block text-xs font-medium text-zinc-400">Tipo</label>
      <div className="mb-4 grid grid-cols-2 gap-1.5">
        {ALL_EDGE_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => updateEdgeConfig(edgeId, { kind: k })}
            aria-pressed={kind === k}
            className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
              kind === k
                ? 'border-violet-500 bg-violet-500/10 text-violet-300'
                : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            {EDGE_KIND_UI[k].label}
          </button>
        ))}
      </div>

      <label className="mb-1 block text-xs font-medium text-zinc-400" htmlFor="edge-weight-input">
        Peso (opcional)
      </label>
      <div className="flex gap-1.5">
        <input
          id="edge-weight-input"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          placeholder="Igual entre irmãs"
          value={weight ?? ''}
          onChange={handleWeightChange}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500"
        />
        {weight !== undefined && (
          <button
            type="button"
            onClick={() => clearEdgeWeight(edgeId)}
            title="Voltar ao peso implícito"
            className="shrink-0 rounded-lg border border-zinc-700 px-2 text-xs text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
          >
            Limpar
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-zinc-500">
        Sem peso definido, a carga se divide igualmente entre as arestas que saem do mesmo nó (FR-004).
        Pesos que não somam 100% são normalizados automaticamente pelo engine.
      </p>
    </aside>
  );
}
