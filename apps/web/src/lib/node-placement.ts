export const DESKTOP_COLUMNS = 4;
/** No celular a tela é estreita: menos colunas deixam os nós maiores quando o canvas se ajusta a eles. */
export const COMPACT_COLUMNS = 2;

const ORIGIN = 80;
const COLUMN_GAP = 220;
const ROW_GAP = 140;

/**
 * Posição do próximo nó adicionado por clique/toque (sem arrastar): uma grade simples, para não empilhar tudo
 * no mesmo ponto. Pula casas já ocupadas — por nós arrastados ou que sobraram depois de apagar outros.
 */
export function nextNodePosition(existing: readonly { x: number; y: number }[], columns: number): { x: number; y: number } {
  for (let index = 0; ; index++) {
    const position = { x: ORIGIN + (index % columns) * COLUMN_GAP, y: ORIGIN + Math.floor(index / columns) * ROW_GAP };
    const occupied = existing.some((node) => Math.abs(node.x - position.x) < COLUMN_GAP && Math.abs(node.y - position.y) < ROW_GAP);
    if (!occupied) return position;
  }
}
