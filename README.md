# nexora-web

Internet banking do NexoraBanking. React + Vite + TypeScript.

## Pré-requisitos

- Node.js **22.13+ ou 24+** (a 23 não é suportada por ESLint e Vitest)
- npm

## Comandos

| o quê | comando |
|---|---|
| instalar dependências | `npm ci` (versões exatas do `package-lock.json`) |
| rodar em dev | `npm run dev` → abre em **http://localhost:8100** |
| lint | `npm run lint` |
| testes | `npm test` (uma passada) · `npm run test:watch` (modo watch) |
| build de produção | `npm run build` (gera `dist/`) |
| servir o build | `npm run preview` |

A porta **8100** é fixa (`strictPort`): se estiver ocupada, o Vite falha em vez de
pular para outra — é a origem que os serviços liberam no CORS.

## Login contra o Keycloak local

O login é OIDC (Authorization Code + PKCE S256) com `oidc-client-ts` + `react-oidc-context`;
a sessão fica em `sessionStorage` e morre ao fechar a aba.

1. Suba o Keycloak do `nexora-banking` (porta **8180**, realm `nexora`, client público
   `nexora-web`) — README do `nexora-banking`, seção "Keycloak: criar conta e entrar".
2. Crie o arquivo de ambiente a partir do exemplo versionado:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   | variável | valor local |
   |---|---|
   | `VITE_OIDC_AUTHORITY` | `http://localhost:8180/realms/nexora` |
   | `VITE_OIDC_CLIENT_ID` | `nexora-web` |
   | `VITE_OIDC_REDIRECT_URI` | `http://localhost:8100/` (volta do login e do logout) |
   | `VITE_CUSTOMERS_API_URL` | `http://localhost:8101` (API do `customers`) |
   | `VITE_USE_MOCKS` | `false` (ver "Seus dados contra o mock") |

   Sem essas variáveis a tela não sobe: o console mostra `Missing VITE_...`. O Vite só
   lê o `.env.local` ao iniciar; mudou o arquivo, reinicie o `npm run dev`.
3. `npm run dev` e abra **http://localhost:8100**.

**Entrar** abre o login do Keycloak; **Criar conta** abre o cadastro (parâmetro OIDC
padrão `prompt=create`). Na volta, `code` e `state` saem da barra de endereço.

## Seus dados (cadastro de cliente)

Logado, o front chama `GET /customers/me` com o token do login:

| resposta | tela |
|---|---|
| `404` | formulário "Seus dados"; ao enviar, `POST /customers` |
| `200` / `201` | resumo: "Olá, {nome}" e o CPF mascarado |
| `401`, erro de rede, outro status | mensagem de erro e "Tentar novamente" |

O contrato está no `DECISOES.md` do hub, "Contrato do `customers` para a tela Seus dados".

### Seus dados contra o mock

Os testes usam o **MSW** (`src/mocks/customersHandlers.ts`), que segue o contrato. O mesmo
handler pode responder no navegador, para ver a tela sem o `customers` rodando:

1. No `.env.local`, `VITE_USE_MOCKS=true` e reinicie o `npm run dev`.
2. Entre normalmente: o **Keycloak continua real**, só o `customers` é simulado.
3. O mock guarda o cliente só na memória da aba: recarregar a página volta para o formulário.
   O CPF `111.444.777-35` simula o `409 DOCUMENT_OR_EMAIL_IN_USE`.

Desligado por padrão: com o mock ligado, a tela "funciona" mesmo com o backend fora do ar,
e é fácil esquecer que não está falando com a API real. O build de produção não leva o mock.

## Estrutura

```
src/
├── app/          ← App (logado ou não), casca da página e botões de acesso
├── auth/         ← configuração do OIDC, lida das variáveis VITE_OIDC_*
├── features/     ← uma pasta por funcionalidade (tela, componentes e testes juntos)
├── mocks/        ← handlers do MSW (teste e, opcional, dev)
├── shared/       ← o que mais de uma feature usa (ex.: formatMoney, parseReaisToCents)
├── styles/       ← tokens.css (variáveis por função) e estilo global
└── test/         ← setup do Vitest
```

## Regras

- Cor, espaçamento, raio e tipografia vêm de `src/styles/tokens.css`. Nada de valor solto
  em componente.
- Dinheiro chega da API em **centavos inteiros + moeda (ISO 4217)** e só vira texto em
  `formatMoney`. Nunca em float de reais. O caminho de volta (o que o usuário digita) é
  `parseReaisToCents`, que monta os centavos a partir do texto, sem passar por float.
