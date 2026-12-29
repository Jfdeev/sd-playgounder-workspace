import { addEdge } from '@xyflow/react';
import { describe, expect, it } from 'vitest';
import { canvasDesignOf } from '../src/lib/canvas-to-design';
import { validateSubmittedDesign } from '../src/lib/gamification/design-validation';

// Regressão: o id gerado pelo React Flow passava do limite do servidor, e toda solução ligada à mão era
// recusada no Submeter — sem XP e sem destravar o próximo nível.
describe('design montado à mão no canvas', () => {
  it('é aceito pelo servidor com os ids que o React Flow gera', () => {
    const position = { x: 0, y: 0 };
    const [client, lb, app] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
    const nodes = [
      { id: client, position, data: { kind: 'client' as const, variant: 'web' as const } },
      { id: lb, position, data: { kind: 'component' as const, componentType: 'load_balancer' as const, replicas: 1 } },
      { id: app, position, data: { kind: 'component' as const, componentType: 'app_server' as const, replicas: 1 } },
    ];
    const connect = (source: string, target: string) => ({ source, target, sourceHandle: null, targetHandle: null });
    const edges = addEdge(connect(lb, app), addEdge(connect(client, lb), []));

    expect(validateSubmittedDesign(canvasDesignOf(nodes, edges as never))).toMatchObject({ ok: true });
  });
});
