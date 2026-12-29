import nodemailer from 'nodemailer';
import {
  accountDeletedEmail,
  confirmationEmail,
  existingAccountNoticeEmail,
  passwordChangedEmail,
  passwordResetEmail,
  welcomeEmail,
  type EmailMessage,
} from './email-templates';

/**
 * Envio de e-mail por SMTP (decisão do autor, 2026-11-15: sai o Resend, que só entregava com domínio próprio
 * verificado). Padrão: Gmail (`smtp.gmail.com:465`) com a conta do projeto e uma "senha de app" do Google
 * (exige verificação em 2 etapas na conta). Limite do Gmail: ~500 e-mails por dia.
 */

export type SmtpConfig = { host: string; port: number; user: string; password: string; from: string };

/** Lido de `process.env`: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD e EMAIL_FROM. */
type EmailEnv = Readonly<Record<string, string | undefined>>;

/** Configuração SMTP a partir do ambiente; `null` sem usuário ou senha (aí nenhum e-mail sai — só log). */
export function smtpConfig(env: EmailEnv): SmtpConfig | null {
  const user = env.SMTP_USER?.trim();
  const password = env.SMTP_PASSWORD?.trim();
  if (!user || !password) return null;
  const port = Number(env.SMTP_PORT) || 465;
  return {
    host: env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port,
    user,
    password,
    from: env.EMAIL_FROM?.trim() || `System Design Playground <${user}>`,
  };
}

/**
 * Degradação graciosa (research.md §4): se o envio falhar (SMTP não configurado, senha inválida, serviço fora
 * do ar), a falha é logada e a Promise resolve normalmente — um e-mail que não sai nunca bloqueia o cadastro.
 */
async function sendEmail(to: string, message: EmailMessage, what: string): Promise<void> {
  const config = smtpConfig(process.env);
  if (!config) {
    console.error(`[email] SMTP_USER/SMTP_PASSWORD não configurados — ${what} para ${to} não foi enviado.`);
    return;
  }
  try {
    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: { user: config.user, pass: config.password },
    });
    await transport.sendMail({ from: config.from, to, subject: message.subject, html: message.html, text: message.text });
  } catch (error) {
    console.error(`[email] falha ao enviar ${what} para ${to}:`, error);
  }
}

/** Envia o email de confirmação de conta (FR-013a). `token` vai em claro no link; o banco guarda só o hash. */
export async function sendConfirmationEmail(to: string, token: string, baseUrl: string): Promise<void> {
  const confirmationUrl = `${baseUrl}/api/account/confirm-email?token=${encodeURIComponent(token)}`;
  await sendEmail(to, confirmationEmail(confirmationUrl), 'email de confirmação');
}

/**
 * Relatório de segurança, item 8: o cadastro responde igual para email novo e existente (não revela quem
 * tem conta); quem já tem conta recebe este aviso, para saber da tentativa e entrar pelo login.
 */
export async function sendExistingAccountNotice(to: string, baseUrl: string): Promise<void> {
  await sendEmail(to, existingAccountNoticeEmail(`${baseUrl}/entrar`), 'aviso de conta existente');
}

/** Link de redefinição de senha (specs/conta-lgpd, US1) — vale 1 hora e serve uma vez. */
export async function sendPasswordResetEmail(to: string, token: string, baseUrl: string): Promise<void> {
  const resetUrl = `${baseUrl}/redefinir-senha?token=${encodeURIComponent(token)}`;
  await sendEmail(to, passwordResetEmail(resetUrl), 'link de redefinição de senha');
}

/** Aviso de segurança depois que a senha foi redefinida, com o caminho para recuperar a conta se não foi a pessoa. */
export async function sendPasswordChangedNotice(to: string, baseUrl: string): Promise<void> {
  await sendEmail(to, passwordChangedEmail(`${baseUrl}/esqueci-senha`), 'aviso de senha alterada');
}

/** Comprovante da exclusão da conta (LGPD) — enviado depois que os dados já foram apagados. */
export async function sendAccountDeletedNotice(to: string): Promise<void> {
  await sendEmail(to, accountDeletedEmail(), 'comprovante de exclusão de conta');
}

/** Boas-vindas: quando o e-mail é confirmado ou na criação de uma conta pelo Google. */
export async function sendWelcomeEmail(to: string, baseUrl: string): Promise<void> {
  await sendEmail(to, welcomeEmail(`${baseUrl}/app`), 'e-mail de boas-vindas');
}
