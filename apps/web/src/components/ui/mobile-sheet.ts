/**
 * Abaixo de `lg`, transforma um painel lateral ou menu suspenso numa folha presa à base da tela
 * (specs/confirmacao-celular, US2). Só classes `max-lg:`, então some-se às classes do painel sem mudar nada no
 * computador.
 */
export const MOBILE_SHEET =
  'max-lg:fixed max-lg:inset-x-0 max-lg:top-auto max-lg:bottom-0 max-lg:z-40 max-lg:mt-0 max-lg:max-h-[65dvh] max-lg:w-auto max-lg:overflow-y-auto max-lg:rounded-b-none max-lg:rounded-t-2xl max-lg:border-x-0 max-lg:border-t max-lg:border-zinc-700 max-lg:pb-6 max-lg:shadow-2xl';
