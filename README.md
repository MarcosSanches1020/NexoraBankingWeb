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

## Estrutura

```
src/
├── features/     ← uma pasta por funcionalidade (tela, componentes e testes juntos)
├── shared/       ← o que mais de uma feature usa (ex.: formatMoney)
├── styles/       ← tokens.css (variáveis por função) e estilo global
└── test/         ← setup do Vitest
```

## Regras

- Cor, espaçamento, raio e tipografia vêm de `src/styles/tokens.css`. Nada de valor solto
  em componente.
- Dinheiro chega da API em **centavos inteiros + moeda (ISO 4217)** e só vira texto em
  `formatMoney`. Nunca em float de reais.
