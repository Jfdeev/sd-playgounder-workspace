'use client';

/**
 * Barra de utilitários do canvas — apps/web/src/components/canvas/challenge-topbar.tsx
 *
 * Substitui o antigo `problem-brief.tsx` (uma barra fixa no topo que só mostrava o título/enunciado
 * do problema — sempre um único problema fixo). Pedido direto do autor: essa barra agora hospeda
 * utilitários — botão de Desafios (trocar/escolher desafio) e botão de Templates (arquitetura
 * pronta) lado a lado — o conteúdo do desafio ativo (enunciado, rubrica, dicas) migrou pro card no
 * canto inferior esquerdo (`challenge-card.tsx`), igual ao site de inspiração.
 */

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Blocks, BookOpen, Calculator, ChevronDown, HelpCircle, Lock, Siren, Sparkles, Trophy } from 'lucide-react';
import { ALL_PROBLEMS, INCIDENTS, PROBLEM_LEVELS } from '@sdp/problems';
import type { TemplateId } from '@sdp/knowledge';
import { ARCHITECTURE_TEMPLATES, type ArchitectureTemplate } from '@/lib/canvas-templates';
import { blockingLevel, isChallengeUnlocked, LEVEL_LABEL } from '@/lib/challenge-progression';
import { useProgressionStore } from '@/stores/progression-store';
import { MOBILE_SHEET } from '@/components/ui/mobile-sheet';
import { CapacityCalculatorPanel } from './capacity-calculator-panel';
import { ReferenceArchitecturesMenu } from './reference-architectures-menu';
import { DesignsMenu } from '../designs/designs-menu';
import type { DesignContextKind } from '@/lib/designs/shared-view';
import { StyleSheet } from './style-sheet';

// Nomes do site de inspiração que ainda não têm um Problem completo autorado — aparecem na lista
// como "em breve" (sempre bloqueados), pra manter a lista visualmente parecida com o site sem
// fingir que existe conteúdo que não existe.

function useClickOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    function handler(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) onOutside();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onOutside]);
}

export function ChallengeTopBar({
  activeChallengeId,
  activeIncidentId,
  onSelectChallenge,
  onSelectIncident,
  onApplyTemplate,
  onLoadPreset,
  onOpenDesign,
}: {
  activeChallengeId: string | null;
  activeIncidentId: string | null;
  onOpenDesign: (designId: string, version?: number) => void;
  onSelectChallenge: (problemId: string) => void;
  onSelectIncident: (incidentId: string) => void;
  onApplyTemplate: (template: ArchitectureTemplate) => void;
  onLoadPreset: (presetId: string) => void;
}) {
  const [openMenu, setOpenMenu] = useState<'challenges' | 'incidents' | 'templates' | 'architectures' | 'calculator' | 'designs' | null>(null);
  const [openStyleId, setOpenStyleId] = useState<TemplateId | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setOpenMenu(null));

  // Seleciona o array direto do store, sem embrulhar num `new Set(...)` aqui: um seletor Zustand
  // precisa devolver a mesma referência entre renders quando o valor não mudou (v5 roda em cima de
  // `useSyncExternalStore`, que compara snapshots com `Object.is`) — criar um objeto novo a cada
  // render gera loop de re-render. Ver o comentário em challenge-progression.ts.
  const completedIds = useProgressionStore((s) => s.completedIds);
  const progress = useProgressionStore((s) => s.progress);
  const designContext: { kind: DesignContextKind; id: string | null } = activeIncidentId
    ? { kind: 'incident', id: activeIncidentId }
    : activeChallengeId
      ? { kind: 'challenge', id: activeChallengeId }
      : { kind: 'sandbox', id: null };

  return (
    <div ref={containerRef} className="flex shrink-0 items-center gap-2 border-b border-zinc-800 bg-zinc-950 px-4 py-2 max-lg:overflow-x-auto max-lg:[scrollbar-width:none]! lg:flex-wrap">
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'challenges' ? null : 'challenges'))}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
        >
          <Sparkles className="size-4 text-violet-400" aria-hidden />
          Desafios
          <ChevronDown className="size-3.5 text-zinc-500" aria-hidden />
        </button>
        {openMenu === 'challenges' && (
          <div className={`absolute left-0 top-full z-20 mt-1 max-h-[70vh] w-72 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 shadow-xl ${MOBILE_SHEET}`}>
            {/* M4.2: agrupado por nível; o nível inteiro abre junto, então o motivo da trava vai no cabeçalho. */}
            {PROBLEM_LEVELS.map((level) => {
              const problems = ALL_PROBLEMS.filter((problem) => problem.level === level);
              const blockedBy = blockingLevel(problems[0]!.id, ALL_PROBLEMS, completedIds);
              return (
                <div key={level} className="mb-1 last:mb-0">
                  <p className="px-2.5 pb-0.5 pt-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">{LEVEL_LABEL[level]}</p>
                  {blockedBy && <p className="px-2.5 pb-1 text-xs text-zinc-500">Resolva um problema do nível {LEVEL_LABEL[blockedBy]}.</p>}
                  {problems.map((problem) => {
                    const unlocked = isChallengeUnlocked(problem.id, ALL_PROBLEMS, completedIds);
                    const solved = completedIds.includes(problem.id);
                    const active = activeChallengeId === problem.id;
                    return (
                      <button
                        key={problem.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          onSelectChallenge(problem.id);
                          setOpenMenu(null);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition ${
                          active ? 'bg-violet-600/20 text-violet-300' : 'text-zinc-200 hover:bg-zinc-800'
                        } disabled:cursor-not-allowed disabled:text-zinc-600 disabled:hover:bg-transparent`}
                      >
                        <span>{problem.title}{solved ? ' ✓' : ''}</span>
                        {!unlocked && <Lock className="size-3.5 shrink-0" aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* M3: incidentes — livres, sem trava de ordem; cada um com seu próprio canvas. */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'incidents' ? null : 'incidents'))}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
        >
          <Siren className="size-4 text-violet-400" aria-hidden />
          Incidentes
          <ChevronDown className="size-3.5 text-zinc-500" aria-hidden />
        </button>
        {openMenu === 'incidents' && (
          <div className={`absolute left-0 top-full z-20 mt-1 w-72 rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 shadow-xl ${MOBILE_SHEET}`}>
            {INCIDENTS.map((incident) => {
              const resolved = progress?.incidentsResolved.some((r) => r.incidentId === incident.id) ?? false;
              return (
                <button
                  key={incident.id}
                  type="button"
                  onClick={() => {
                    onSelectIncident(incident.id);
                    setOpenMenu(null);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition ${
                    activeIncidentId === incident.id ? 'bg-violet-600/20 text-violet-300' : 'text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <span>
                    {incident.title}
                    {resolved ? ' ✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'templates' ? null : 'templates'))}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
        >
          <Blocks className="size-4 text-violet-400" aria-hidden />
          Templates
          <ChevronDown className="size-3.5 text-zinc-500" aria-hidden />
        </button>
        {openMenu === 'templates' && (
          <div className={`absolute left-0 top-full z-20 mt-1 w-80 rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 shadow-xl ${MOBILE_SHEET}`}>
            {ARCHITECTURE_TEMPLATES.map((template) => (
              <div key={template.id}>
                <div className="flex items-center gap-1 rounded-md transition hover:bg-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyTemplate(template);
                      setOpenMenu(null);
                    }}
                    className="flex w-full flex-col gap-0.5 px-2.5 py-2 text-left"
                  >
                    <span className="text-sm font-medium text-zinc-200">{template.label}</span>
                    <span className="text-xs text-zinc-500">{template.description}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenStyleId((id) => (id === template.id ? null : template.id))}
                    aria-label={`Quando usar ${template.label}?`}
                    title={`Quando usar ${template.label}?`}
                    className="mr-1.5 shrink-0 rounded-full p-1 text-zinc-600 hover:text-violet-400"
                  >
                    <HelpCircle className="size-3.5" aria-hidden />
                  </button>
                </div>
                {openStyleId === template.id && <StyleSheet templateId={template.id} />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* M2.5: arquiteturas de referência — só no canvas livre (FR-009). */}
      <ReferenceArchitecturesMenu
        open={openMenu === 'architectures'}
        disabled={activeChallengeId !== null || activeIncidentId !== null}
        onToggle={() => setOpenMenu((m) => (m === 'architectures' ? null : 'architectures'))}
        onSelect={(presetId) => {
          onLoadPreset(presetId);
          setOpenMenu(null);
        }}
      />

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'calculator' ? null : 'calculator'))}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
        >
          <Calculator className="size-4 text-violet-400" aria-hidden />
          Calculadora
          <ChevronDown className="size-3.5 text-zinc-500" aria-hidden />
        </button>
        {openMenu === 'calculator' && (
          <div className={`absolute left-0 top-full z-20 mt-1 rounded-lg border border-zinc-800 bg-zinc-900 shadow-xl ${MOBILE_SHEET}`}>
            <CapacityCalculatorPanel />
          </div>
        )}
      </div>

      {/* M4.1: designs salvos na conta, histórico e compartilhamento. */}
      <DesignsMenu
        open={openMenu === 'designs'}
        onToggle={() => setOpenMenu((m) => (m === 'designs' ? null : 'designs'))}
        context={designContext}
        onOpen={(designId, version) => {
          setOpenMenu(null);
          onOpenDesign(designId, version);
        }}
      />

      {/* M2.7: biblioteca de princípios — página própria (o autosave por design já preserva o canvas ao navegar). */}
      <Link
        href="/app/biblioteca"
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
      >
        <BookOpen className="size-4 text-violet-400" aria-hidden />
        Biblioteca
      </Link>

      {/* M2.8: progresso verificado pelo servidor (XP, nível, ofensiva, conquistas) e o ranking. */}
      <Link
        href="/app/progresso"
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-violet-500"
      >
        <Trophy className="size-4 text-violet-400" aria-hidden />
        Progresso
      </Link>
    </div>
  );
}
