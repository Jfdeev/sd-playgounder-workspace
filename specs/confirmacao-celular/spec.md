# Feature Specification: Confirmação obrigatória e uso no celular

**Feature Branch**: `feature/013-confirmation-mobile`

**Created**: 2026-12-29

**Status**: Done

**Input**: Pedido do autor, com o site já publicado: uma tela depois do login que só libera o app com o email
confirmado; e deixar o app responsivo ("é impossível de utilizar este app no celular").

## User Scenarios

### US1 — Confirmar o email antes de entrar (P1)
1. **Given** conta não confirmada, **When** entro, **Then** vejo só a tela de confirmação, com "Já confirmei",
   "Reenviar o link" (3 por hora) e "Sair", em qualquer endereço de `/app`.
2. **Given** a tela aberta, **When** confirmo em outra aba e volto, **Then** o app abre sozinho.
3. **Given** o link aberto no navegador em que a mesma conta está logada, **Then** vou direto pro app; sem essa
   sessão, vou pro login com o aviso de confirmado.
4. **Given** conta não confirmada, **Then** ainda consigo baixar meus dados e excluir a conta (LGPD).
5. **Given** conta Google, **Then** nunca vejo essa tela (o email já vem confirmado).

### US2 — Usar no celular (P1)
Abaixo de 1024px (`lg`); no computador nada muda.
1. O canvas ocupa a largura toda. "Componentes" abre a lista numa folha na base; tocar adiciona o componente
   sem empilhar em outro.
2. Tocar na bolinha de um nó e depois na de outro cria a conexão. Tocar no nó abre a configuração na base.
3. Menus do topo rolam na horizontal e abrem como folha; nada passa da largura da tela.
4. Resultado, score e narrador dividem uma área rolável; o canvas continua visível.

## Fora de escopo
- As rotas de API não exigem email confirmado: o bloqueio é da interface.
- App nativo (product-context: "Sem app mobile nativo").

## Correção encontrada na verificação
Design ligado à mão era sempre recusado no Submeter (400): o id que o React Flow gera tem 82 caracteres e o
limite do servidor era 64. Sem XP e sem destravar o nível seguinte. Limite agora 128
(`design-validation.ts`, vale também para salvar designs), com teste usando o gerador real de ids.

## Verificação (2026-12-29, navegador em 375x812 e 390x780, conta descartável já apagada)
- Conta não confirmada vê só a tela; depois de confirmada no banco, "Já confirmei" abre o app.
- Encurtador de URL montado do zero (componentes, conexões, réplicas) e submetido: +100 XP.
- Canvas, menus, desafio, incidente, Progresso, Ranking, Biblioteca e página inicial sem rolagem lateral.
- Em 1366x768 o canvas mantém as três colunas.
- Não verificado: aparelho físico, e o clique real no link de confirmação (só a regra de destino, por teste).
