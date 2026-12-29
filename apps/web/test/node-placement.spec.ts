import { describe, expect, it } from 'vitest';
import { COMPACT_COLUMNS, DESKTOP_COLUMNS, nextNodePosition } from '../src/lib/node-placement';

function fill(count: number, columns: number) {
  const nodes: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) nodes.push(nextNodePosition(nodes, columns));
  return nodes;
}

describe('nextNodePosition', () => {
  it('preenche a grade linha por linha, no número de colunas pedido', () => {
    expect(fill(5, DESKTOP_COLUMNS).map((n) => n.y)).toEqual([80, 80, 80, 80, 220]);
    expect(fill(3, COMPACT_COLUMNS)).toEqual([{ x: 80, y: 80 }, { x: 300, y: 80 }, { x: 80, y: 220 }]);
  });

  it('reaproveita a casa livre depois que um nó é apagado, sem cair em cima de outro', () => {
    const [first, , third] = fill(3, DESKTOP_COLUMNS);
    expect(nextNodePosition([first!, third!], DESKTOP_COLUMNS)).toEqual({ x: 300, y: 80 });
  });

  it('desvia de um nó arrastado para perto da casa', () => {
    expect(nextNodePosition([{ x: 100, y: 100 }], COMPACT_COLUMNS)).not.toEqual({ x: 80, y: 80 });
  });
});
