/**
 * Campo de réplicas do painel de configuração (FR-014): o texto digitado só vira valor do nó quando é
 * um inteiro ≥ 1. Devolve o número aceito, ou `null` se o texto ainda não é um valor válido.
 */
export function parseReplicasInput(text: string): number | null {
  const value = Number(text);
  return Number.isInteger(value) && value >= 1 ? value : null;
}
