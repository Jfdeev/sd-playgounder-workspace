'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { primaryButtonClassName } from '@/app/_components/form-styles';
import { AccountPanel } from '@/components/progress/account-panel';

/**
 * Tela no lugar do app enquanto o email não é confirmado (specs/confirmacao-celular, US1; substitui a faixa
 * de specs/conta-lgpd). Ao voltar pra aba, confere de novo sozinha — a confirmação costuma acontecer em
 * outra aba. Baixar dados e excluir a conta continuam aqui: são direitos do titular (LGPD), não do app.
 */
export function EmailConfirmationRequired({ email }: { email: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [checking, startChecking] = useTransition();

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') router.refresh();
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [router]);

  async function resend() {
    setSending(true);
    const response = await fetch('/api/account/confirmation', { method: 'POST' }).catch(() => null);
    setSending(false);
    if (response?.ok) return toast.success(`Link de confirmação enviado para ${email}.`);
    if (response?.status === 429) return toast.error('Você já pediu 3 links nesta hora — tente de novo mais tarde.');
    if (response?.status === 409) return router.refresh();
    toast.error('Não deu pra reenviar agora. Tente de novo.');
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-violet-500/10 text-violet-400">
          <MailCheck className="size-5" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-white">Confirme seu email para entrar</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Enviamos um link para <strong className="break-all text-zinc-200">{email}</strong>. Abra o email e clique em
          “Confirmar e-mail”. Se não encontrar, olhe a caixa de spam.
        </p>

        <div className="mt-6 space-y-3">
          <button type="button" onClick={() => startChecking(() => router.refresh())} disabled={checking} className={primaryButtonClassName}>
            {checking ? 'Conferindo…' : 'Já confirmei'}
          </button>
          <button
            type="button"
            onClick={() => void resend()}
            disabled={sending}
            className="w-full rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {sending ? 'Enviando…' : 'Reenviar o link'}
          </button>
        </div>

        <p className="mt-4 text-xs text-zinc-500">Email errado? Saia e crie outra conta com o email certo.</p>
        <AccountPanel />
      </div>
    </main>
  );
}
