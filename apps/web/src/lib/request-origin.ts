/**
 * Origem pública do site (ex.: `https://app.vercel.app`) a partir dos cabeçalhos da requisição — para montar
 * links em lugares que não recebem o `Request` (os eventos do Auth.js). Atrás de proxy (Vercel), host e
 * protocolo vêm de `x-forwarded-host`/`x-forwarded-proto`; é o mesmo critério que o Next.js usa para o
 * `request.url` das rotas. `null` sem host.
 */
export function originFromHeaders(headers: Pick<Headers, 'get'>): string | null {
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  if (!host) return null;
  const protocol = headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${protocol.split(',')[0]!.trim()}://${host.split(',')[0]!.trim()}`;
}
