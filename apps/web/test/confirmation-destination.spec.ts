import { describe, expect, it } from 'vitest';
import { confirmationDestination } from '../src/lib/confirmation-destination';

describe('confirmationDestination', () => {
  it('entra direto no app quando a mesma conta já está logada', () => {
    expect(confirmationDestination('ana@example.com', 'Ana@example.com')).toBe('/app');
  });

  it('sem sessão, ou com outra conta logada, vai para o login com o aviso', () => {
    expect(confirmationDestination('ana@example.com', null)).toBe('/entrar?confirmado=1');
    expect(confirmationDestination('ana@example.com', 'outra@example.com')).toBe('/entrar?confirmado=1');
  });
});
