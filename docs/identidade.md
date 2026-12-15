# Identidade visual do NexoraBanking

Tema **escuro**, derivado da marca NexoraTech do Markin: azul-marinho quase preto, rede em
azul e um único destaque neon (ciano). Os valores moram em `src/styles/tokens.css`; este
guia diz **quando** usar cada um. Componente nunca usa cor, espaço ou fonte solta.

Referência: `src/assets/brand/nexora-logo.jpg` (logotipo) e
`src/assets/brand/nexora-background.png` (fundo).

## Paleta

| token | valor | função |
|---|---|---|
| `--color-surface` | `#0a0b1f` | fundo da página |
| `--color-surface-muted` | `#000817` | área afundada: campo de formulário, faixa de rodapé |
| `--color-surface-raised` | `#111a3a` | área elevada: card, modal, menu |
| `--color-text` | `#eef3ff` | texto corrido, títulos, valores |
| `--color-text-muted` | `#a9b8d9` | texto secundário: legenda, rótulo, ajuda |
| `--color-primary` | `#25a9ca` | **destaque (neon)**: botão primário, link, borda ativa |
| `--color-primary-hover` | `#4fc6e3` | botão primário em hover |
| `--color-on-primary` | `#000817` | texto sobre o botão primário |
| `--color-secondary` | `#16316f` | preenchimento do botão secundário, item selecionado |
| `--color-danger` | `#ff7a7a` | erro, valor negativo |
| `--color-success` | `#3ddc97` | confirmação |
| `--color-warning` | `#f5c04a` | alerta |
| `--color-border` | `#1e3a7a` | divisória decorativa (nunca a única pista de um controle) |
| `--color-border-control` | `#5a6c9c` | borda de campo e de controle |
| `--color-focus` | `#5fd4f0` | anel de foco (`:focus-visible`) |

`#002968` (linhas de rede do fundo) fica só na imagem: não é destaque nem token.

### Contraste medido (WCAG 2.x)

Calculado pela fórmula de luminância relativa da WCAG a partir de `tokens.css` e travado
por `src/styles/tokens.contrast.test.ts` — mudou um valor abaixo do mínimo, o teste quebra.

Texto (mínimo AA **4.5:1**) e controle de interface (mínimo **3:1**):

| frente | sobre `surface` | sobre `surface-muted` | sobre `surface-raised` | mínimo |
|---|---|---|---|---|
| `--color-text` | 17.49 | 18.05 | 15.33 | 4.5 |
| `--color-text-muted` | 9.76 | 10.07 | 8.55 | 4.5 |
| `--color-primary` (link, botão) | 7.04 | 7.26 | 6.17 | 4.5 |
| `--color-danger` | 7.70 | 7.94 | 6.75 | 4.5 |
| `--color-success` | 11.00 | 11.35 | 9.64 | 4.5 |
| `--color-warning` | 11.59 | 11.96 | 10.16 | 4.5 |
| `--color-border-control` | 3.76 | 3.88 | 3.29 | 3 |
| `--color-focus` | 11.26 | 11.62 | 9.87 | 3 |

Rótulo de botão:

| par | razão | mínimo |
|---|---|---|
| `--color-on-primary` sobre `--color-primary` | 7.26 | 4.5 |
| `--color-on-primary` sobre `--color-primary-hover` | 10.05 | 4.5 |
| `--color-text` sobre `--color-secondary` | 11.10 | 4.5 |
| borda de hover `--color-primary` contra o botão `--color-secondary` (controle, não texto) | 4.47 | 3 |

Combinações **proibidas** (abaixo do mínimo):

- `--color-primary` sobre `--color-secondary` (4.47): ciano nunca como texto em fundo azul.
- `--color-border` como borda de controle (1.80 sobre `surface`): só divisória decorativa.

## Uso do neon

O ciano `--color-primary` é **só destaque**: botão primário, link, borda do campo ativo e
brilho (`--glow-primary`). **Texto corrido nunca é neon** — `--color-text` e
`--color-text-muted` são claros e o teste garante que não coincidem com o destaque. Um
destaque por área: se tudo brilha, nada é destaque.

## Tipografia

Pilha do sistema (`--font-family-base`): sem fonte externa, sem requisição a mais e sem
texto piscando no carregamento.

| token | tamanho | uso |
|---|---|---|
| `--font-size-caption` | 0.875rem | legenda, mensagem de erro, ajuda |
| `--font-size-body` | 1rem | texto corrido, campo, botão |
| `--font-size-subtitle` | 1.25rem | subtítulo |
| `--font-size-title` | 2rem | título de tela |
| `--font-size-display` | 2.5rem | nome na home, saldo no card |

Pesos: `--font-weight-regular` (400) texto, `--font-weight-medium` (500) rótulo e botão,
`--font-weight-bold` (700) título e saldo. Entrelinha `--line-height-base` (1.5) no texto e
`--line-height-tight` (1.2) em título.

## Logotipo

- É o "N" da NexoraTech, usado **como está**: não redesenhar, não recolorir o degradê.
- Tamanho mínimo: `--size-logo-min` (2rem). Na home: `--size-logo-hero` (7rem).
- Respiro: no mínimo `--space-md` livre em volta; nada encosta no N.
- Sobre fundo escuro: o arquivo atual (`nexora-logo.jpg`) traz um quadrado quase preto
  próprio; aplicar `mix-blend-mode: lighten` para ele sumir no fundo da página. Só serve
  sobre os tons de `surface`.
- **Pendente:** versão vetorial (SVG) e versão monocromática (N em `--color-text`, para
  fundo claro ou impressão). Não existem os arquivos; o N não deve ser redesenhado aqui.

## Onde entra o fundo

`nexora-background.png` é **atmosfera de vitrine**: home e telas públicas (abrir conta,
login). Fica à direita, coberto por um degradê de `--color-surface` à esquerda, para o texto
sempre cair em área lisa e o contraste medido continuar valendo. **Não** entra em tela com
dado (extrato, saldo, formulário longo): ali o fundo é `--color-surface` puro.

## Componentes base

### Botão

| estado | primário | secundário |
|---|---|---|
| normal | fundo `--color-primary`, texto `--color-on-primary` | fundo `--color-secondary`, texto `--color-text` |
| hover | fundo `--color-primary-hover` + `--glow-primary` | borda `--color-primary` |
| foco | anel `--color-focus` (`--focus-ring-width`) | igual |
| desabilitado | fundo `--color-surface-raised`, texto `--color-text-muted`, sem brilho, `cursor: not-allowed` | igual |
| carregando | rótulo troca por "Enviando…", desabilitado | igual |

Raio `--radius-md`, padding `--space-sm` `--space-lg`, peso `--font-weight-medium`.

### Campo de formulário

| estado | aparência |
|---|---|
| normal | fundo `--color-surface-muted`, borda `--color-border-control`, rótulo `--color-text-muted` sempre visível (não só placeholder) |
| foco | borda `--color-primary` + anel `--color-focus` |
| erro | borda `--color-danger` **e** mensagem em texto abaixo do campo, em `--color-danger`, `--font-size-caption`, ligada por `aria-describedby`; o campo recebe `aria-invalid="true"`. Erro nunca é só cor |
| desabilitado | texto `--color-text-muted`, sem foco |

### Card de saldo

Fundo `--color-surface-raised`, raio `--radius-lg`, padding `--space-lg`. Rótulo ("Saldo
disponível") em `--color-text-muted`; valor em `--font-size-display`, `--font-weight-bold`,
`--color-text`, `font-variant-numeric: tabular-nums`. Borda superior de 2px em
`--color-primary` é o único neon do card.

### Valor monetário

- Entrada: **centavos inteiros + código ISO 4217** (como vem da API). Nunca `float` de reais.
- Exibição: `formatMoney` (`src/shared/money/formatMoney.ts`) usando
  `Intl.NumberFormat('pt-BR', { style: 'currency', currency })`. A moeda **sempre** aparece.
- Exemplo verificável: `123456` + `BRL` → `R$ 1.234,56`.
- Negativo: sinal de menos do `Intl` **e** cor `--color-danger` (`-R$ 50,00`). Nunca só a
  cor, nunca parênteses.
- Números com `font-variant-numeric: tabular-nums` para alinhar em coluna.
