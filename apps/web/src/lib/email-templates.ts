import { LEGAL_CONTROLLER } from './legal';

/**
 * Conteúdo dos e-mails do app: um layout só (tabelas e estilos inline, que é o que clientes de e-mail
 * entendem) e, por mensagem, o texto e o botão. Toda mensagem leva também a versão em texto puro — ajuda a
 * não cair no spam e é o que aparece em cliente sem HTML.
 */

export type EmailMessage = { subject: string; html: string; text: string };

type Content = {
  subject: string;
  /** Resumo que o cliente de e-mail mostra ao lado do assunto. */
  preview: string;
  title: string;
  paragraphs: string[];
  action?: { label: string; url: string };
  /** Linha final em destaque menor (ex.: "se não foi você..."). */
  note?: string;
};

const BRAND = 'System Design Playground';
const COLORS = { page: '#f4f4f5', card: '#ffffff', header: '#18181b', accent: '#7c3aed', text: '#27272a', muted: '#71717a' };

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderHtml({ preview, title, paragraphs, action, note }: Content): string {
  const paragraph = (text: string) =>
    `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:${COLORS.text};">${escapeHtml(text)}</p>`;
  const button = action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="border-radius:8px;background:${COLORS.accent};">` +
      `<a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">${escapeHtml(action.label)}</a>` +
      `</td></tr></table>` +
      `<p style="margin:0 0 16px;font-size:12px;line-height:18px;color:${COLORS.muted};">Se o botão não funcionar, copie e cole este endereço no navegador:<br><a href="${escapeHtml(action.url)}" style="color:${COLORS.accent};word-break:break-all;">${escapeHtml(action.url)}</a></p>`
    : '';
  const noteHtml = note
    ? `<p style="margin:16px 0 0;padding-top:16px;border-top:1px solid #e4e4e7;font-size:13px;line-height:20px;color:${COLORS.muted};">${escapeHtml(note)}</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.page};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page};padding:32px 16px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${COLORS.card};border-radius:12px;overflow:hidden;">
<tr><td style="background:${COLORS.header};padding:20px 32px;font-size:16px;font-weight:700;color:#ffffff;">${BRAND}</td></tr>
<tr><td style="padding:32px;">
<h1 style="margin:0 0 20px;font-size:20px;line-height:28px;color:${COLORS.text};">${escapeHtml(title)}</h1>
${paragraphs.map(paragraph).join('\n')}
${button}
${noteHtml}
</td></tr>
</table>
<p style="margin:16px 0 0;font-size:12px;line-height:18px;color:${COLORS.muted};">${BRAND} · dúvidas: ${escapeHtml(LEGAL_CONTROLLER.contactEmail)}</p>
</td></tr></table>
</body>
</html>`;
}

function renderText({ title, paragraphs, action, note }: Content): string {
  return [title, '', ...paragraphs, ...(action ? [`${action.label}: ${action.url}`] : []), ...(note ? ['', note] : []), '', `— ${BRAND} · ${LEGAL_CONTROLLER.contactEmail}`].join(
    '\n',
  );
}

function build(content: Content): EmailMessage {
  return { subject: `${content.subject} — ${BRAND}`, html: renderHtml(content), text: renderText(content) };
}

export function confirmationEmail(confirmationUrl: string): EmailMessage {
  return build({
    subject: 'Confirme seu e-mail',
    preview: 'Falta um clique para ativar sua conta.',
    title: 'Confirme seu e-mail',
    paragraphs: ['Que bom ter você por aqui! Confirme seu e-mail para ativar a conta e começar a resolver os desafios.'],
    action: { label: 'Confirmar e-mail', url: confirmationUrl },
    note: 'Se você não criou uma conta, ignore este e-mail.',
  });
}

export function existingAccountNoticeEmail(loginUrl: string): EmailMessage {
  return build({
    subject: 'Tentativa de cadastro com seu e-mail',
    preview: 'Alguém tentou criar uma conta com este e-mail.',
    title: 'Você já tem uma conta',
    paragraphs: ['Alguém tentou criar uma conta com este e-mail, que já está cadastrado. Se foi você, é só entrar.'],
    action: { label: 'Entrar', url: loginUrl },
    note: 'Se não foi você, ignore este aviso — nada mudou na sua conta.',
  });
}

export function passwordResetEmail(resetUrl: string): EmailMessage {
  return build({
    subject: 'Redefinir sua senha',
    preview: 'Use o link para criar uma senha nova.',
    title: 'Redefinir sua senha',
    paragraphs: ['Recebemos um pedido para redefinir a senha da sua conta. O link vale 1 hora e funciona uma vez.'],
    action: { label: 'Criar senha nova', url: resetUrl },
    note: 'Se não foi você que pediu, ignore este e-mail — sua senha continua a mesma.',
  });
}

export function passwordChangedEmail(recoveryUrl: string): EmailMessage {
  return build({
    subject: 'Sua senha foi alterada',
    preview: 'A senha da sua conta acabou de ser trocada.',
    title: 'Sua senha foi alterada',
    paragraphs: [
      'A senha da sua conta acabou de ser redefinida, e as sessões abertas em outros aparelhos foram encerradas. Se foi você, não precisa fazer nada.',
      'Se não foi você, peça um novo link de redefinição agora:',
    ],
    action: { label: 'Recuperar minha conta', url: recoveryUrl },
    note: `Em caso de dúvida, fale com a gente em ${LEGAL_CONTROLLER.contactEmail}.`,
  });
}

export function accountDeletedEmail(): EmailMessage {
  return build({
    subject: 'Sua conta foi excluída',
    preview: 'Seus dados foram apagados.',
    title: 'Sua conta foi excluída',
    paragraphs: [
      'Como você pediu, sua conta e os dados ligados a ela (designs, progresso, XP, conquistas e perfil) foram apagados de forma definitiva.',
      'Obrigado por ter treinado com a gente. Se quiser voltar, é só criar uma conta nova.',
    ],
    note: `Se não foi você que pediu a exclusão, fale com a gente em ${LEGAL_CONTROLLER.contactEmail}.`,
  });
}

export function welcomeEmail(appUrl: string): EmailMessage {
  return build({
    subject: 'Boas-vindas',
    preview: 'Sua conta está pronta. Comece pelos desafios básicos.',
    title: 'Sua conta está pronta!',
    paragraphs: [
      'Agora você pode montar arquiteturas no canvas, simular a carga e ver onde o sistema quebra.',
      'Comece por um desafio do nível Básico e use Submeter: cada desafio resolvido vale XP e destrava o próximo nível.',
    ],
    action: { label: 'Ir para os desafios', url: appUrl },
  });
}
