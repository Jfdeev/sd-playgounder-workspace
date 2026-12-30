# System Design Playground

## Leitura obrigatória antes de qualquer tarefa neste repo

- [`docs/product-context.md`](docs/product-context.md) — fonte de verdade funcional.
  Rege toda decisão de escopo, arquitetura e prioridade. Em caso de conflito com
  qualquer outro documento, **este vence**.
- [`docs/foundational-doc.md`](docs/foundational-doc.md) — documento completo
  (lista exaustiva de funcionalidades, concorrentes, diferenciais). Consultar
  quando precisar de mais profundidade do que a versão condensada oferece.

Nenhuma feature, dependência, endpoint ou decisão de arquitetura pode ser criada
fora do que está descrito nesses dois arquivos. Se algo necessário não estiver
lá, pare e pergunte ao autor — não assuma, não improvise.

## Estrutura do monorepo

```
apps/web/            # Next.js: canvas, problemas, resultado
packages/engine/      # cálculo puro — o ativo real do projeto
packages/knowledge/    # fichas de característica/estilo de arquitetura, dado versionado (M2.6)
packages/narrator/    # prompt + parsing da explicação em linguagem natural
packages/problems/    # catálogo de problemas + rubricas, como dados versionados
packages/ui/          # componentes compartilhados
```

Gerenciador de pacotes: **pnpm workspaces** (`pnpm-workspace.yaml`).

## Governança SDD

Este projeto segue Spec-Driven Development via GitHub Spec Kit
(`.specify/`). A ordem de construção é por marco (M0, M1, ...) conforme
`docs/product-context.md` §10 — nenhum marco começa antes do critério de saída
do anterior ser atingido.

<!-- SPECKIT START -->
**Plano ativo**: nenhum — confirmação obrigatória e uso no celular
([specs/confirmacao-celular/spec.md](specs/confirmacao-celular/spec.md), 2026-12-29): sem email confirmado, `/app`
mostra só a tela de confirmação; abaixo de `lg` a paleta, a configuração e os menus viram folhas na base da tela
(`components/ui/mobile-sheet.ts`). Antes disso, pré-lançamento de conta e LGPD concluído ([specs/conta-lgpd/spec.md](specs/conta-lgpd/spec.md),
2026-11-10): recuperar senha (`/esqueci-senha`, `/redefinir-senha`), reenviar confirmação, baixar
dados e excluir conta (Progresso), `/privacidade` e `/termos` (responsável: System Design Playground, contato
sdplaygrounder@gmail.com; emails por SMTP/Gmail via `SMTP_USER`/`SMTP_PASSWORD` — o Resend saiu em 2026-11-15). Antes disso, os 13 itens do relatório de segurança
([specs/ajustes-gerais/security-report.md](specs/ajustes-gerais/security-report.md)) foram corrigidos em 2026-11-05
(dependências atualizadas, `pnpm audit` zerado; narrador recalcula no servidor; cabeçalhos HTTP; limites de
cadastro/login por conta + IP; sessão revogável com `user.sessionVersion`, migração `0006` aplicada ao Neon). Ao
publicar, definir `CLIENT_IP_HEADER`. Depois: P1 do M4 (widgets animados, galeria da comunidade) ou M5.

Ajustes gerais (pós-M4) ([specs/ajustes-gerais/spec.md](specs/ajustes-gerais/spec.md)): **concluído e verificado
no browser (2026-11-05)**. Card do desafio só verifica a rubrica com Submeter (`lib/rubric-status.ts` — Simular
deixava tudo ✓ sem XP); modais/toasts no lugar de alert/confirm/prompt (`lib/dialogs.ts`, `DialogHost` com Radix,
`sonner`); animação de XP (`celebrateXp`); `AppPage`/`AppPageNav` nas telas fora do canvas; `app/app/loading.tsx` e
idas ao Neon em paralelo nas rotas de atividade. Engine, narrador e banco intocados.

M4.3 — Wiki de conceitos e progresso por conceito ([specs/conceitos-progresso-m4-3/plan.md](specs/conceitos-progresso-m4-3/plan.md)):
**concluído e verificado no browser (2026-10-29)**, `spec.md` em `Done`. 13 conceitos aprovados como categoria
`concepts` da biblioteca do M2.7 (`packages/knowledge/src/library/concepts.ts`, fonte DDIA por capítulo;
campos `tradeoff`/`chapter`/`relatedEntryIds` validados), `Problem.concepts` nos 12 e `problemsForConcept`
derivado. `apps/web`: seção Conceitos em `/app/biblioteca` com "aparece em" (trava calculada no servidor),
chips no card do desafio, "Por conceito" em `/app/progresso` (`lib/gamification/concept-progress.ts`).
Engine, narrador, banco e `NARRATOR_PROMPT_VERSION` intocados.

M4.2 — Biblioteca de 12 problemas ([specs/biblioteca-problemas-m4-2/plan.md](specs/biblioteca-problemas-m4-2/plan.md)):
**concluído e verificado no browser (2026-10-29)**, `spec.md` em `Done`. 9 problemas novos em
`packages/problems/src/catalog/` (conteúdo aprovado em `content-draft.md`), `Problem.level` e
`ALL_PROBLEMS` em ordem de nível, critérios repetidos em `rubric-criteria.ts`. `apps/web`: progressão
por nível (`challenge-progression.ts`, cliente e servidor), menu Desafios agrupado, matriz de conexões
com 5 conexões novas (rate_limiter → cache/nosql_kv, worker → notifications, auth_service → app_server,
api_gateway → kafka/event_stream, kafka/event_stream → analytics/data_warehouse). Engine, narrador, banco
e `NARRATOR_PROMPT_VERSION` intocados.

M4.1 — Designs na conta, histórico e compartilhamento ([specs/designs-conta-m4-1/plan.md](specs/designs-conta-m4-1/plan.md)):
**concluído e verificado no browser (2026-10-25)**, `spec.md` em `Done`. Tabelas `savedDesigns` e
`designVersions` (migração `0005` aplicada ao Neon), rotas em `/api/designs`, menu "Meus designs" no canvas,
link `/app/d/[token]` só para logados. `src/middleware.ts` só repassa o caminho de `/app` pro layout
devolver `voltar` no login. Engine, narrador e `NARRATOR_PROMPT_VERSION` intocados.

M3 — Modo Incidente ([specs/modo-incidente-m3/plan.md](specs/modo-incidente-m3/plan.md)): **concluído
e verificado no browser (2026-10-24)**, `spec.md` em `Done`. 5 incidentes (um por tipo de falha) em
`packages/problems/src/incidents/` — parte pública no índice do pacote, causa plantada só em
`@sdp/problems/server`. Falhas como transformação relativa do design; "o engine identifica a causa" =
busca de unicidade (só a causa plantada reproduz a tela), testada por incidente. Diagnóstico
(componente + tipo) e fix conferidos no servidor (`/api/incidents/[id]`), 100 XP por incidente. Engine
ganhou `capacityFactor` opcional (snapshot de não-regressão de todo design existente intacto).

M2.5 — Arquiteturas de referência ([specs/arquiteturas-referencia/plan.md](specs/arquiteturas-referencia/plan.md)):
**concluído e verificado no browser (2026-10-08)**, `spec.md` em `Done`. `packages/knowledge` ganhou
`reference-architectures` (tipos, 7 invariantes, `toDesign`) e 5 presets aprovados pelo autor em
`presets/`: GitHub, Discord (mensagens + gateway), iFood (busca), Nubank (Defense Platform) e Netflix
(nuvem + Open Connect). `apps/web`: menu "Arquiteturas" (só no canvas livre), `loadedPresetId` no
store, "Por que está aqui" no nó e o aviso de valores ilustrativos. Testes garantem, por preset:
invariantes, arestas na matriz do canvas, `simulate()` sem violação e nenhum nó saturado em 1.000 rps.
Engine, narrador, banco e `NARRATOR_PROMPT_VERSION` intocados.

M2.7 — Biblioteca de princípios de arquitetura
([specs/biblioteca-principios-arquitetura/plan.md](specs/biblioteca-principios-arquitetura/plan.md)):
**concluído e verificado no browser (2026-10-07)**, `spec.md` em `Done`. `packages/knowledge` ganhou a
biblioteca (39 entradas aprovadas pelo autor em 2026-10-03 — 9 de Clean Architecture incluindo os 5
SOLID, 19 características de Richards & Ford fora das 7 dimensões, 11 padrões do Fowler só como
leitura), `validateLibraryEntries`, rota `/app/biblioteca` (herda o guard do layout), busca sem acento
(por nome, id ou grupo) e o link "Ler na biblioteca" nas 3 dicas do M2.6 (`Hint.libraryEntryId`) —
`tsc`/482 testes/build limpos. Engine, narrador, banco e `NARRATOR_PROMPT_VERSION` intocados. A
verificação achou e corrigiu 1 bug (busca por "solid" vazia).

M2.8 — Gamificação e progresso na conta ([specs/gamificacao-progresso-conta/plan.md](specs/gamificacao-progresso-conta/plan.md)):
**concluído e verificado no browser (2026-10-23)**, `spec.md` em `Done`. XP só por submissão
reexecutada pelo servidor (`POST /api/submissions`), eventos imutáveis com chave única (o driver
`neon-http` não tem transação), progresso derivado por consulta, ofensiva, conquistas, ranking e perfil
público por apelido (só logados). Regras puras em `apps/web/src/lib/gamification/`, banco em
`apps/web/src/db/gamification.ts`; migração `0004` aplicada ao Neon. A trava de desafios lê o servidor.

M2.6 — Fundamentos de arquitetura ([specs/fundamentos-arquitetura/plan.md](specs/fundamentos-arquitetura/plan.md)):
**código completo e verificado no browser (2026-09-27)** — `packages/knowledge` (7 fichas de característica + 4
de estilo), dicas de responsabilidade/acoplamento, UI de ficha, narrador citando uma ficha real via
`citation_id`. Achou e corrigiu 2 bugs reais (narrador 500-ava em design saturado; timeout do narrador
subido de 5s pra 15s por decisão do autor — RNF-5/SC-003 de M2 atualizados). US4 foi implementada antes
do critério de saída do M2 (decisão do autor, 2026-09-26). `spec.md` promovido a `Done` em 2026-10-24
(decisão do autor).

M2 — Avaliação e biblioteca ([specs/avaliacao-biblioteca-m2/plan.md](specs/avaliacao-biblioteca-m2/plan.md)):
**código completo** (US1-US4: score por dimensão, narrador via Google Gemini `gemini-2.5-flash`,
solução de referência, calculadora de capacidade) — `tsc`/381 testes/build limpos nos 4 pacotes.
Catálogo de problemas fica em 3 (não 6) neste marco — decisão de `/speckit-clarify`. **Spec `Done`
com ressalva (decisão do autor, 2026-10-03)**: critério de saída ("narrador nunca contradiz o engine
em 20 submissões consecutivas") aceito com 17/20 submissões reais contra o prompt v3, 0 contradições
— as 3 restantes bateram na cota do free tier do Gemini (20 req/dia). Pendências abertas: SC-003
(5/17 acima de 15s) e a própria cota limitando o narrador em produção. **v3 (2026-10-02)**: correção de 3 bugs do engine (throughput/gargalo comparava capacidade
com o λ total em vez de usar ρ; ramo async pesado escondia o ramo síncrono da latência; cache
ponderava percentis por (1−h) em vez do limiar de cauda) — números mudam pro mesmo design, então
o cache do narrador foi invalidado e submissões observadas antes disso não contam.

Marcos concluídos: M4.3 (Wiki de conceitos, acima), M4.2 (Biblioteca de 12 problemas, acima), M4.1 (Designs na conta, acima), M3 (Modo Incidente, acima), M2.8 (Gamificação, acima), M2.6 (Fundamentos, acima), M2.5 (Arquiteturas de referência, acima), M2.7 (Biblioteca de princípios, acima), M2 (Avaliação e biblioteca, com ressalva — acima), M1.5 (Catálogo expandido de componentes,
[specs/catalogo-expandido-m1-5/plan.md](specs/catalogo-expandido-m1-5/plan.md)), M1 (Canvas e
submissão, [specs/canvas-submissao-m1/plan.md](specs/canvas-submissao-m1/plan.md)), M0.5 (Landing
Page e Conta, [specs/landing-page-conta-m0-5/plan.md](specs/landing-page-conta-m0-5/plan.md)) — mais
um lote fora do fluxo formal entre M1.5 e M2 (canvas sandbox/desafios/templates/Simular,
[specs/canvas-sandbox-desafios-templates/decisions.md](specs/canvas-sandbox-desafios-templates/decisions.md)).
<!-- SPECKIT END -->
