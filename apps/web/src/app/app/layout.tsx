import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { EmailConfirmationRequired } from '@/components/layout/email-confirmation-required';
import { findUserById } from '@/db/account';
import { PATHNAME_HEADER } from '@/lib/designs/return-path';
import { SignOutButton } from './_sign-out-button';

// Header mínimo compartilhado por /app/[problemId] — email da sessão + sair (movido do antigo
// placeholder de M0.5, apps/web/src/app/app/page.tsx, que agora só redireciona).
export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session) {
    // M4.1: volta pra página pedida depois do login (o middleware repassa o caminho).
    const path = (await headers()).get(PATHNAME_HEADER);
    redirect(path ? `/entrar?voltar=${encodeURIComponent(path)}` : '/entrar');
  }
  // specs/confirmacao-celular, US1: sem email confirmado, a tela de confirmação entra no lugar do app (lido do
  // banco — a confirmação pode ter acontecido em outro navegador).
  const account = session.user?.id ? await findUserById(session.user.id) : null;

  return (
    <div className="flex h-dvh flex-col bg-zinc-950">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-800 px-4 py-2 lg:px-6 lg:py-3">
        <p className="shrink-0 text-sm font-semibold text-zinc-100">System Design Playground</p>
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate text-xs text-zinc-500 max-sm:hidden">{session.user?.email}</span>
          <SignOutButton />
        </div>
      </header>
      {account && !account.emailVerified ? (
        <EmailConfirmationRequired email={account.email} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      )}
    </div>
  );
}
