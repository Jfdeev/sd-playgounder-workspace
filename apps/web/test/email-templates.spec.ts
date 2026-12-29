import { describe, expect, it } from 'vitest';
import {
  accountDeletedEmail,
  confirmationEmail,
  escapeHtml,
  existingAccountNoticeEmail,
  passwordChangedEmail,
  passwordResetEmail,
  welcomeEmail,
} from '../src/lib/email-templates';
import { LEGAL_CONTROLLER } from '../src/lib/legal';

const URL_WITH_QUERY = 'https://sdp.example.com/api/account/confirm-email?token=abc&x=1';

describe('escapeHtml', () => {
  it('escapa os caracteres especiais de HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('modelos de e-mail', () => {
  const all = [
    confirmationEmail(URL_WITH_QUERY),
    existingAccountNoticeEmail('https://sdp.example.com/entrar'),
    passwordResetEmail('https://sdp.example.com/redefinir-senha?token=t'),
    passwordChangedEmail('https://sdp.example.com/esqueci-senha'),
    accountDeletedEmail(),
    welcomeEmail('https://sdp.example.com/app'),
  ];

  it('todo e-mail tem assunto com a marca, HTML completo, texto puro e o contato', () => {
    for (const message of all) {
      expect(message.subject).toMatch(/ — System Design Playground$/);
      expect(message.html).toMatch(/^<!DOCTYPE html>/);
      expect(message.html).toContain(LEGAL_CONTROLLER.contactEmail);
      expect(message.text).toContain(LEGAL_CONTROLLER.contactEmail);
      expect(message.text).not.toContain('<');
    }
  });

  it('o link do botão aparece escapado no HTML e cru no texto', () => {
    const message = confirmationEmail(URL_WITH_QUERY);
    expect(message.html).toContain('href="https://sdp.example.com/api/account/confirm-email?token=abc&amp;x=1"');
    expect(message.text).toContain(`Confirmar e-mail: ${URL_WITH_QUERY}`);
  });

  it('e-mail sem botão não tem link de ação', () => {
    const message = accountDeletedEmail();
    expect(message.html).not.toContain('Se o botão não funcionar');
    expect(message.text).toContain('apagados de forma definitiva');
  });

  it('senha alterada e boas-vindas levam os links certos', () => {
    expect(passwordChangedEmail('https://sdp.example.com/esqueci-senha').text).toContain('Recuperar minha conta: https://sdp.example.com/esqueci-senha');
    expect(welcomeEmail('https://sdp.example.com/app').text).toContain('Ir para os desafios: https://sdp.example.com/app');
  });
});
