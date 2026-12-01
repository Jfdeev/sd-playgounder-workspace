import { describe, expect, it } from 'vitest';
import { parseReplicasInput } from '../src/lib/replicas-input';

describe('parseReplicasInput', () => {
  it('aceita inteiros maiores ou iguais a 1', () => {
    expect(parseReplicasInput('1')).toBe(1);
    expect(parseReplicasInput('7')).toBe(7);
  });

  it('recusa vazio, zero, negativo, decimal e texto', () => {
    for (const text of ['', ' ', '0', '-2', '1.5', 'abc']) {
      expect(parseReplicasInput(text)).toBeNull();
    }
  });
});
