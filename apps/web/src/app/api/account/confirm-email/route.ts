import { auth } from '@/auth';
import { consumeToken, markEmailVerified } from '@/db/account';
import { sendWelcomeEmail } from '@/lib/email';
import { confirmationDestination } from '@/lib/confirmation-destination';

/**
 * Link de confirmação de e-mail (M0.5). Só aceita token do fluxo de confirmação — um link de redefinição
 * de senha não confirma nada aqui (specs/conta-lgpd, FR-001). Uso único; o banco guarda só o hash. Como o
 * token só vale uma vez, as boas-vindas saem uma vez só.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const email = token ? await consumeToken('confirmation', token, new Date()) : null;

  if (!email) {
    return Response.redirect(`${url.origin}/entrar?erro=link_invalido`, 302);
  }

  await markEmailVerified(email);
  await sendWelcomeEmail(email, url.origin);

  const session = await auth();
  return Response.redirect(`${url.origin}${confirmationDestination(email, session?.user?.email)}`, 302);
}
