'use client';

/**
 * Card de desafio — apps/web/src/components/canvas/challenge-card.tsx
 *
 * Canto inferior esquerdo, igual ao site de inspiração (`sdplayground.vercel.app/#/playground`):
 * título, enunciado curto, checklist de rubrica À MOSTRA (decisão do autor — ver comentário de
 * `packages/problems/src/types.ts`) e dicas estáticas colapsáveis. Só renderiza quando existe um
 * desafio ativo — no canvas livre (sandbox) este componente nem monta.
 *
 * Posicionado `absolute` relativo ao container do mapa do canvas (o div que envolve só o
 * `<ReactFlow>` em `canvas.tsx`) — não mais relativo ao Canvas inteiro. Corrigido depois que o
 * autor relatou o card sobrepondo o rodapé (toolbar de Simular/Submeter + ResultPanel): antes o
 * container relativo empilhava mapa E rodapé, então `bottom-4` caía na mesma altura dos dois.
 * `left-4` (não mais `left-[240px]`) porque este componente agora só existe dentro da área do
 * mapa, que já começa depois da Paleta — não precisa mais compensar a largura dela por conta
 * própria.
 *
 * A rubrica é reavaliada a cada submissão — antes da primeira, cada critério aparece como "não
 * verificado ainda" (nem passou, nem falhou). Lê `lastResult`/`lastDesign` da store, sempre o par
 * exato que `simulate()` produziu junto — nunca recomputa `design` a partir dos `nodes`/`edges`
 * *atuais* (achado numa revisão do `advisor`: fazer isso emparelharia um design editado depois da
 * submissão com o resultado de antes, e um critério como "usa cache" poderia mudar de status sem
 * que a latência exibida refletisse mais esse design).
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronDown, ChevronUp, Circle, LogOut, X } from 'lucide-react';
import { getLibraryEntry } from '@sdp/knowledge';
import type { Problem } from '@sdp/problems';
import { criterionStatus } from '@/lib/rubric-status';
import { useCanvasStore } from '@/stores/canvas-store';
import { ReferenceSolutionPanel } from './reference-solution-panel';

export function ChallengeCard({ problem, onLeave, paletteOpen }: { problem: Problem; onLeave: () => void; paletteOpen: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  // No celular o card cobre metade do canvas: recolhe ao abrir os componentes, pro nó novo ficar à vista.
  useEffect(() => {
    if (paletteOpen) setCollapsed(true);
  }, [paletteOpen]);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [openHintId, setOpenHintId] = useState<string | null>(null);
  const [referenceSolutionOpen, setReferenceSolutionOpen] = useState(false);

  const lastResult = useCanvasStore((s) => s.lastResult);
  const lastDesign = useCanvasStore((s) => s.lastDesign);
  const lastRunKind = useCanvasStore((s) => s.lastRunKind);
  const lastRun = { kind: lastRunKind, result: lastResult, design: lastDesign };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="absolute bottom-4 left-4 z-10 rounded-lg border border-zinc-800 bg-zinc-950/95 px-4 py-2 text-sm font-medium text-zinc-200 shadow-xl backdrop-blur hover:border-violet-500"
      >
        {problem.title}
        <ChevronUp className="ml-2 inline size-3.5" aria-hidden />
      </button>
    );
  }

  return (
    <div className="absolute bottom-4 left-4 z-10 w-80 max-lg:inset-x-2 max-lg:bottom-2 max-lg:w-auto rounded-lg border border-zinc-800 bg-zinc-950/95 shadow-xl backdrop-blur">
      <div className="flex items-start justify-between gap-2 border-b border-zinc-800 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Desafio</p>
          <h2 className="text-sm font-semibold text-zinc-100">{problem.title}</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setReferenceSolutionOpen((v) => !v)}
            aria-pressed={referenceSolutionOpen}
            aria-label="Ver solução de referência"
            title="Ver solução de referência"
            className={`rounded-md p-1 hover:bg-zinc-800 ${referenceSolutionOpen ? 'text-violet-400' : 'text-zinc-500 hover:text-zinc-200'}`}
          >
            <BookOpen className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Recolher"
            title="Recolher"
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <ChevronDown className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onLeave}
            aria-label="Sair do desafio"
            title="Sair do desafio"
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto px-4 py-3 max-lg:max-h-[30dvh]">
        <p className="text-xs text-zinc-400">{problem.statement}</p>

        {/* M4.3: os conceitos que o desafio exercita, cada um levando ao verbete na biblioteca. */}
        <ul className="mt-2 flex flex-wrap gap-1" aria-label="Conceitos deste desafio">
          {problem.concepts.map((conceptId) => (
            <li key={conceptId}>
              <Link
                href={`/app/biblioteca?entry=${conceptId}`}
                className="inline-flex rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 hover:border-violet-500 hover:text-violet-200"
              >
                {getLibraryEntry(conceptId)?.name ?? conceptId}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-3">
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">Critérios</h3>
          {lastRunKind !== 'submit' && (
            <p className="mb-1.5 text-xs text-violet-300">Submeta para validar os critérios e ganhar XP — Simular não conta.</p>
          )}
          <ul className="space-y-1">
            {problem.rubric.map((criterion) => {
              const status = criterionStatus(criterion, lastRun);
              return (
                <li key={criterion.id} className="flex items-center gap-2 text-xs">
                  {status === 'pass' && <span className="text-emerald-400">✓</span>}
                  {status === 'fail' && <X className="size-3 text-red-400" aria-hidden />}
                  {status === 'unchecked' && <Circle className="size-2.5 text-zinc-600" aria-hidden />}
                  <span
                    className={
                      status === 'pass' ? 'text-emerald-300' : status === 'fail' ? 'text-red-300' : 'text-zinc-500'
                    }
                  >
                    {criterion.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-3 border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={() => setHintsOpen((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wide text-zinc-500 hover:text-zinc-300"
          >
            Dicas
            {hintsOpen ? <ChevronUp className="size-3.5" aria-hidden /> : <ChevronDown className="size-3.5" aria-hidden />}
          </button>
          {hintsOpen && (
            <ul className="mt-2 space-y-1.5">
              {problem.hints.map((hint) => (
                <li key={hint.id}>
                  <button
                    type="button"
                    onClick={() => setOpenHintId((id) => (id === hint.id ? null : hint.id))}
                    className="text-left text-xs text-violet-300 hover:text-violet-200"
                  >
                    {hint.prompt}
                  </button>
                  {openHintId === hint.id && (
                    <div className="mt-1 space-y-1">
                      <p className="text-xs text-zinc-400">{hint.body}</p>
                      {hint.libraryEntryId && (
                        <Link
                          href={`/app/biblioteca?entry=${encodeURIComponent(hint.libraryEntryId)}`}
                          className="inline-flex items-center gap-1 text-xs text-violet-300 underline hover:text-violet-200"
                        >
                          <BookOpen className="size-3" aria-hidden />
                          Ler na biblioteca
                        </Link>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {referenceSolutionOpen && <ReferenceSolutionPanel problem={problem} />}
      </div>
    </div>
  );
}
