# DESIGN.md — Portfólio Gustavo Vinicius (v1)

Direção de arte do novo portfólio. Deriva de `PORTFOLIO_REBUILD.md` (§5–7); em conflito, o briefing vence. Tokens implementados em `app/globals.css` (`@theme`); prévia viva em `/styleguide`.

## 1. Princípios

1. **O site é a prova.** Cada seção precisa parecer algo que o visitante quer para a própria empresa.
2. **O protagonista é sempre um site.** Todo 3D, vídeo e efeito mostra projetos reais (Vesuno, Karyven) ou conceitos rotulados. Nada de esferas, blobs ou partículas sem propósito.
3. **Cinematográfico é execução, não tema:** luz, profundidade, ritmo de scroll, cortes, tipografia monumental. Sem claquete, rolo de filme ou letterbox.
4. **Ousadia num lugar só por tela.** Um elemento memorável (o título, o Slab, um vídeo); o resto quieto.
5. **Acessível por padrão:** reduced-motion, teclado e contraste não são opcionais.

## 2. Cor

| Token (Tailwind) | Valor | Uso |
|---|---|---|
| `base` | `#08080A` | Fundo de tudo |
| `surface-1` | `#0F0F12` | Cards, seções alternadas |
| `surface-2` | `#16161A` | Hover, elementos elevados |
| `line` | `rgb(255 255 255 / .08)` | Divisórias, bordas |
| `line-strong` | `rgb(255 255 255 / .16)` | Borda de botão ghost |
| `fg` | `#EDEDEF` | Títulos e corpo (17,1:1 no base) |
| `fg-muted` | `#8A8A93` | Apoio, labels (5,8:1 no base) |
| `accent` | `#FF6A1A` papaia | CTA, cursor, detalhe do 3D, número ativo, progresso (7,0:1) |
| `accent-hover` | `#FF7D38` | Hover do CTA |
| `on-accent` | `#08080A` | Texto sobre o acento |

**Regra dos 5%:** o acento nunca passa de ~5% da área visível. Um CTA primário por tela. Proibido gradiente roxo→azul. Os cases mantêm as próprias cores (roxo da Vesuno, verde da Karyven) dentro das telas; o papaia contrasta com os dois.

## 3. Tipografia

| Papel | Fonte | Fonte de origem |
|---|---|---|
| Display | **Clash Display** (variável 200–700) | Fontshare, ITF Free Font License (uso comercial grátis), self-hosted em `app/fonts/` |
| Texto | **Inter Tight** | Google Fonts (OFL) |
| Mono / labels | **JetBrains Mono** | Google Fonts (OFL) |

Inter Tight + JetBrains Mono em vez de Geist + Geist Mono: o site da Karyven (um dos cases) já usa Geist, e o portfólio não pode parecer o case. Display decidida: Clash Display (comparada com Unbounded e Space Grotesk).

| Token | Tamanho | Leading | Tracking | Uso |
|---|---|---|---|---|
| `text-hero` | `clamp(4rem, 13vw, 14rem)` | 0.85 | -0.04em | Título da hero, caixa-alta, display 600 |
| `text-display` | `clamp(2.75rem, 7vw, 7.5rem)` | 0.9 | -0.035em | Títulos de seção gigantes, CTA final |
| `text-title` | `clamp(2rem, 3.6vw, 3.5rem)` | 1 | -0.03em | Títulos de bloco, display 500 |
| `text-lead` | `clamp(1.25rem, 1.6vw, 1.5rem)` | 1.4 | — | Subtítulos |
| `text-body` | 17px | 1.5 | — | Corpo, máx. ~60ch |
| `.label` | 11px mono | 1.3 | 0.1em, caixa-alta | `01 — PROJETOS`, tags, metadados |

## 4. Grid e espaço

- 12 colunas, margens laterais `px-gutter` (4vw).
- Seções com pin: 100–300vh. Seções normais: respiro de ~12vh entre blocos.
- Raio: `rounded-card` (20px) para cards; `rounded-slab` (18px) para telas; botões `rounded-full`.

## 5. Motion

| Token | Curva | Uso |
|---|---|---|
| `ease-expo` / GSAP `expo.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas (0.8–1.2s), hovers |
| `ease-quart-in-out` / GSAP `power4.inOut` | `cubic-bezier(0.76, 0, 0.24, 1)` | Movimento na tela, transições de página |
| saídas | `power3.inOut` | 0.4–0.6s |

Nada de bounce ou elastic. Feedback de pressão: `scale(0.97)`, 160–200ms. Todos os plugins GSAP são registrados em `lib/gsap.ts` (importe de lá, nunca de `"gsap"`).

**Componentes de motion (Fase 1):**

| Componente | Arquivo | Comportamento | Reduced motion |
|---|---|---|---|
| Smooth scroll | `components/motion/smooth-scroll.tsx` | Lenis (lerp 0.1) no ticker do GSAP, sincronizado ao ScrollTrigger | Scroll nativo |
| Vertical Cut Reveal | `components/motion/text-reveal.tsx` | SplitText em linhas mascaradas, `yPercent 120 → 0`, stagger 0.08, `expo.out` 1.1s; `trigger="mount"` ou `"scroll"` | Fade de opacidade 0.6s |
| Scramble | `components/motion/scramble-text.tsx` | ScrambleText ao entrar na tela e no hover do link/botão pai | Texto estático |
| Botão magnético | `components/motion/magnetic.tsx` | `gsap.quickTo`, atração ≤ 12px, só pointer fino | Estático |
| Cursor | `components/motion/cursor.tsx` | Ponto 8px + anel (blend difference); cresce com label sobre `data-cursor="Ver case"`, incha sobre links | Cursor nativo (também em touch) |
| Roll label | `RollLabel` em `components/ui/button.tsx` | Texto sobe e a cópia entra por baixo no hover | Sem transição |
| Grão | `components/motion/grain.tsx` | Ruído SVG fixo, 4,5% de opacidade, sem animação | Igual |

## 6. Material 3D (Fase 3)

Vidro escuro (`MeshTransmissionMaterial`, aberração cromática baixa), borda em metal escovado escuro, emissivo só no acento. HDRI de estúdio (Poly Haven, CC0). Key light fria + rim light papaia. Bloom sutil, Noise e Vignette.

## 7. Componentes base

- **Button** (`components/ui/button.tsx`): `primary` (acento, um por tela), `ghost` (borda `line-strong`), `link` (sublinhado que desenha no hover). Tamanhos `sm` 44px, `md` 56px, `lg` 64px.
- **LocalClock** (`components/site/local-clock.tsx`): hora local no header, sem mismatch de hidratação.
- Contato: `lib/site.ts` (WhatsApp e e-mail). CTA final sem formulário.

## 8. Acessibilidade

- Foco visível sempre: outline 2px no acento, offset 3px (`:focus-visible` global), inclusive com o cursor custom ativo.
- Hover só em `(hover: hover)`; cursor e magnetismo só em `(pointer: fine)` sem reduced-motion.
- Texto animado: o SplitText mantém `aria-label`; o scramble expõe o texto limpo para leitores de tela.
- Animação de entrada nunca bloqueia interação.

## 9. Proibido

Cara de template (hero centralizado + 3 cards com ícone + gradiente roxo); 3D que não mostra sites; tema de cinema literal; copiar marca, fonte ou texto de Apple, Lando Norris, Bugatti etc.; depoimentos, logos ou métricas inventados (conceitos sempre rotulados); scroll-jacking que trava; animação sem fallback; vídeo sem poster.

## 10. Conflitos com skills (o briefing vence)

- `frontend-design` lista "fundo quase-preto + acento único", "labels mono em caixa-alta" e "`01 — LABEL`" como clichês. O briefing pede os três. Compensamos com execução (3D, tipografia display, grão, luz).
- `design-taste-frontend` proíbe tilt e pede contatos `.example`. O briefing pede tilt ≤ 6° e contatos reais. Essa skill não é carregada neste projeto (ela registra um hook de Stop próprio).

## 11. Decisões

| Data | Decisão |
|---|---|
| 2026-12-02 | Acento papaia `#FF6A1A` (escolhido vendo a prévia; lime ficaria próximo do verde da Karyven) |
| 2026-12-02 | Sem formulário por agora: CTA final = WhatsApp + e-mail |
| 2026-12-02 | Texto Inter Tight + JetBrains Mono (diferencia da Karyven) |
| 2026-12-02 | Fonte display: Clash Display |
| 2026-12-02 | Relógio local: Curitiba, PR (fuso America/Sao_Paulo) |
| 2026-12-02 | Home refeita como um palco único com scroll (`components/home/`): mesa com notebook 3D → mergulho na tela → fita 3D de vídeos → galeria 3×2. Linha do tempo em `components/home/timeline.ts` |
| 2026-12-02 | Exceção ao "sem bounce": as tags de papel caem com overshoot e o crachá/ticket balançam como objetos pendurados (física de pêndulo, só nesses três elementos) |
| 2026-12-02 | Fonte manuscrita Caveat Brush (Google Fonts, OFL) só no letreiro da hero |
| 2026-12-02 | Luz do notebook: estúdio de softboxes gerado em código (`studioEnvironment` em `gallery-scene.ts`) no lugar do HDRI da Poly Haven, que deixava o tampo escuro (teto preto refletido); tone mapping Neutral |
| 2026-12-02 | Frase da hero: "NINGUÉM ESQUECE / UM SITE ASSIM" (tom de desejo), manuscrito "feito sob medida". Textos falam com "você", sem métricas nem prazos inventados |
| 2026-12-02 | Home volta a ter venda curta depois da galeria: Por quê → Serviços → Processo (4 passos) → Contato. Pacotes entram com os preços definidos (ver Planos) |
| 2026-12-02 | Planos: Essential R$ 1.490 (2–3 dias úteis), Signature R$ 2.490 em destaque como oferta principal (4–6), Immersive a partir de R$ 3.990 (7–10). Seção 04 da home, antes do Contato |
