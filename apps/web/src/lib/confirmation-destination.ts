import { normalizeEmail } from './email-address';

/**
 * Para onde o link de confirmação leva depois de confirmar. No navegador em que a mesma conta já está logada,
 * direto pro app. Fora disso, /entrar com o aviso: o link costuma abrir num navegador sem a sessão, e /app
 * jogaria a pessoa pro login sem nenhum sinal de que a confirmação funcionou.
 */
export function confirmationDestination(confirmedEmail: string, sessionEmail: string | null | undefined): string {
  const sameAccount = !!sessionEmail && normalizeEmail(sessionEmail) === normalizeEmail(confirmedEmail);
  return sameAccount ? '/app' : '/entrar?confirmado=1';
}
