'use client';

import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/' })}
      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-zinc-700 px-3 py-1.5 lg:px-4 lg:py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
    >
      <LogOut className="size-4" aria-hidden />
      Sair
    </button>
  );
}
