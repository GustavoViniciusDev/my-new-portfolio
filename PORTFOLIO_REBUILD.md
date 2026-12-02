PORTFOLIO_REBUILD.md — Briefing de recriação do portfólio (v2)

Coloque na raiz do repositório my-new-portfolio. Este arquivo é a fonte da verdade. Leia inteiro antes de escrever código. Se uma skill ou um componente conflitar com ele, este arquivo vence.

0. Resumo em uma frase

Recriar o portfólio de Gustavo Vinicius como uma vitrine de sites premium: escura, 3D, com transições de nível Awwwards. O próprio site precisa ser a prova de que ele entrega o que vende. Público: clientes (donos de negócio, marcas, lançamentos), não recrutadores.

O teste dos 5 segundos: o visitante pensa "quero um site assim para a minha empresa" e vê o botão de contato.

Sobre "cinematográfico"
É linguagem de execução: luz, profundidade, ritmo de scroll, cortes, tipografia monumental, objeto 3D protagonista.
NÃO é tema de cinema (nada de claquete, rolo de filme, "now playing", barras pretas de letterbox como enfeite).
NÃO é arte abstrata solta. Todo 3D e todo efeito precisa mostrar sites. O protagonista do site é sempre um site (os projetos do portfólio), visto em dispositivos ou superfícies 3D.
1. Referências e o que tirar de cada uma
Referência	O que copiar como princípio (nunca a marca)
landonorris.com (Off+Brand)	Arquivo de capacetes em que a forma em volta do capacete reage ao hover; pista de corrida modelada em 3D girando; formas fluidas tiradas da linguagem gráfica do capacete; acento neon de alto contraste; layout modular "On Track / Off Track"; tipografia enorme e energia de marca pessoal. Nossa tradução: um "arquivo de sites" em que cada projeto é um painel/tela 3D que reage ao cursor; formas fluidas derivadas da nossa identidade; seções "Projetos / Conceitos".
Nick Ho (Awwwards)	Visualizador 360° do capacete guiado pelo scroll + GSAP preciso. Tradução: dispositivo/tela 3D que gira com o scroll revelando os sites.
apple.com (páginas de produto)	Revelar o produto em etapas pelo scroll; frases curtas e gigantes; muito espaço; vídeo e 3D sempre a serviço do produto; tipografia com tracking negativo.
Sites de marcas premium (bugatti.com, bmw-m.com, tesla.com, runwayml.com: abrir e observar)	Apple: espaço premium e imagem cinematográfica. Bugatti: fundo preto profundo, austeridade monocromática, tipografia display monumental. BMW M: preto puro + faixa de acento + foto em tela cheia. Tesla: subtração radical, quase zero de UI. Runway: heros fotográficos e editorial.

Sem recursos pagos. Este projeto NÃO usa motionsites.ai, 21st.dev nem getdesign.md (todos exigem pagamento ou conta para gerar prompts/código). Tudo é implementado do zero com as skills gratuitas do skills.sh e bibliotecas open source (GSAP, Lenis, Motion, Three.js/R3F/drei).

2. Preservar do projeto atual
Next.js (App Router) + React + TypeScript + Tailwind 4 + ESLint + components.json (shadcn).
PT (principal) + EN; prefers-reduced-motion; teclado; Open Graph; ano automático no footer.
npm run audit:ui (Playwright 390/768/1440): manter e ampliar (ver §12).
Checks: tsc --noEmit, npm run lint, npm run build.

Sai: os cases de backend (Alexandria Energia, Líder Lex, Cliente Lex, Transactional Wallet, Solis), os diagramas de backend e o posicionamento "Senior Software Engineer". Antes de apagar, criar a branch legacy. Fica no máximo uma linha no "Sobre": design de alto nível com engenharia sênior por trás (diferencial, não destaque).

3. Fase 0 — instalar ferramentas (rodar e confirmar)
3.1 Skills (skills.sh, CLI npx skills add <owner/repo> [--skill <nome>] --agent claude-code)

Direção visual e gosto

bash
npx skills add anthropics/skills --skill frontend-design --agent claude-code
npx skills add leonxlnx/taste-skill --agent claude-code          # design-taste-frontend, high-end-visual-design, minimalist-ui
npx skills add emilkowalski/skills --agent claude-code           # emil-design-eng, review-animations
npx skills add pbakaus/impeccable --agent claude-code
npx skills add vercel-labs/agent-skills --agent claude-code      # web-design-guidelines, vercel-react-best-practices
npx skills add nextlevelbuilder/ui-ux-pro-max-skill --agent claude-code

Motion: skills OFICIAIS do GSAP (as genéricas antigas foram substituídas por estas)

bash
npx skills add greensock/gsap-skills --agent claude-code
# inclui: gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react, gsap-plugins, gsap-utils, gsap-performance, gsap-frameworks

3D: Three.js / React Three Fiber

bash
npx skills add freshtechbro/claudedesignskills --skill react-three-fiber --agent claude-code
npx skills add freshtechbro/claudedesignskills --skill threejs-webgl --agent claude-code
npx skills add enzed/r3f-skills --agent claude-code              # r3f-fundamentals, r3f-loaders, r3f-postprocessing…
npx skills add cloudai-x/threejs-skills --agent claude-code      # threejs-shaders, threejs-lighting, threejs-postprocessing, threejs-textures…
npx skills add MengTo/skills --agent claude-code                 # threejs + gsap (padrões de web design)

Se algum comando falhar, buscar o nome certo em skills.sh, instalar e me avisar o que mudou. Leia os SKILL.md antes de cada fase: gsap-react + gsap-scrolltrigger antes de qualquer animação; react-three-fiber + r3f-postprocessing antes de qualquer 3D; review-animations + impeccable no fim de cada fase.

3.2 Dependências
bash
npm i gsap @gsap/react lenis motion three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing
npm i -D @types/three
# opcional: maath (easing/random 3D), leva (tuning só em dev), @gltf-transform/cli (comprimir modelos)

R3F 9 exige React 19 (verificar versão do projeto; se React 18 → fiber@8 / drei@9).

4. Banco de efeitos (implementar do zero, sem copiar de sites pagos)

Cada efeito tem a técnica sugerida. Criar como componentes próprios em components/motion/ e components/three/, todos com os nossos tokens (§5) e fallback para reduced-motion.

Hero / fundo
Glass Prism Hero: prisma/placa de vidro com refração (MeshTransmissionMaterial do drei, chromaticAberration baixo, HDRI de estúdio). Candidato nº 1 (vidro = "Apple premium").
Liquid Sculpture: forma fluida (MeshDistortMaterial / ruído simplex no vertex shader) na cor de acento, tipo as formas em volta do capacete do Lando.
Volumetric Studio: luz volumétrica de estúdio de produto (spotlight + SpotLight volumétrico do drei + névoa leve).
Shader de fundo: fragment shader fullscreen leve (gradiente de ruído animado ou halftone) em <shaderMaterial>; pausa fora da viewport.
Tipografia 3D: Text3D / Text do drei atravessando o objeto, só num momento pontual.
Scroll (estilo Apple)
Media expansion: vídeo que cresce de card até tela cheia (ScrollTrigger scrub em clip-path/scale).
Hero scrub 360°: rotação do objeto 3D atrelada ao progresso do scroll (scrub: 1, timeline pinada).
Scroll morph: um elemento muda de forma/posição entre seções (GSAP Flip).
Zoom parallax: grid de screenshots em camadas com escalas diferentes no scroll.
Hero parallax: linhas de cards se deslocando em direções opostas com leve rotação 3D.
Projetos / galeria
Curved carousel / perspective gallery: cards em arco com perspective CSS ou planos no R3F.
Orbit gallery / "arquivo de sites": anel de telas 3D (planos com VideoTexture) girando; a tela em foco ganha destaque.
Scroll horizontal pinado: container pinado + x animado pelo scroll (padrão da skill gsap-scrolltrigger).
Stacked sticky cards: position: sticky + escala/escurecimento do card de baixo.
Hover expand / accordion de imagens: flex-grow animado com Motion.
Morphing dialog com vídeo: card → modal usando Motion layoutId.
Texto animado
Vertical cut reveal: linhas mascaradas subindo (GSAP SplitText, que agora é gratuito no GSAP, ou split manual).
Split text / character scale: stagger por caractere.
Scramble text: plugin ScrambleText do GSAP (gratuito) para labels, números e menu.
Text gradient scroll: palavras de um parágrafo acendem de cinza para branco conforme o scroll.
Kinetic type: palavras gigantes com skew/velocidade ligados ao scroll.

Navigation, footer, pacotes, formulários: desenhar do zero seguindo o DESIGN.md (shadcn/ui, que é gratuito, pode servir de base para partes acessíveis como dialog e form).

5. Direção de arte — escrever /design/DESIGN.md na Fase 1
Base: quase-preto #08080A / superfícies #0F0F12, #16161A / linhas rgba(255,255,255,.08) / texto #EDEDEF e #8A8A93.
Acento: um neon de alto contraste, usado em ≤ 5% da tela (CTA, cursor, detalhe do 3D, número ativo). Propor 3 opções com preview na /styleguide: (a) lime elétrico #D7FF3A, (b) laranja-papaia #FF6A1A, (c) azul-gelo #7DF9FF. Proibido gradiente roxo→azul genérico.
Tipografia: display grotesca larga/condensada com personalidade (ex.: Clash Display, Neue Montreal, Space Grotesk, Unbounded, escolher 1) + texto Inter Tight ou Geist. Mono pequena (Geist Mono / JetBrains Mono) para labels técnicos em caixa-alta (01 — PROJETOS).
Hero: clamp(4rem, 13vw, 14rem), tracking -0.04em, line-height 0.85.
Corpo 17–18px, linha 1.5.
Grid: 12 colunas, margens 4vw, seções de 100–300vh quando há pin.
Material 3D: vidro (MeshTransmissionMaterial), metal escovado escuro, emissivo no acento. HDRI de estúdio (Poly Haven), não cenas coloridas.
Easing padrão: expo.out / power4.inOut (GSAP), cubic-bezier(0.16,1,0.3,1) (CSS/Motion). Entradas 0.8–1.2s, saídas 0.4–0.6s. Nada de bounce/elastic.
Grão: leve ruído de filme (overlay SVG/noise 3–4%) para dar textura "cinematográfica" ao preto.
6. O objeto 3D assinatura (o protagonista)

Equivalente ao capacete do Lando, mas o nosso produto é site. Então o protagonista é:

"The Slab" — uma placa de vidro escuro flutuante (tela sem moldura)
Geometria: RoundedBox fino (proporção 16:10) com borda em metal escuro e face frontal de vidro (MeshTransmissionMaterial, leve aberração cromática).
Na face, uma VideoTexture passando gravações reais dos sites (Vesuno, Karyven, conceitos), trocando com um corte suave (shader de transição dissolve/displacement).
Atrás: uma forma fluida em MeshDistortMaterial na cor de acento, como a "forma em volta do capacete" do Lando, que reage ao cursor (estica para o lado do mouse, pulsa no hover).
Luz: key light fria + rim light no acento + Environment de estúdio; Bloom sutil e Noise/Vignette via @react-three/postprocessing.
Comportamento no scroll (hero → projetos):
0%: placa levemente inclinada, girando devagar, título gigante atrás (o texto passa atrás do objeto: profundidade).
0→40%: giro de ~180° guiado pelo scroll (ScrollTrigger scrub), estilo visualizador 360° do Nick Ho; a tela troca de site no meio do giro.
40→100%: a câmera aproxima até a tela ocupar a viewport → corte para a seção de projetos (a tela "vira" o primeiro case, shared transition).
Alternativa B (se o slab ficar genérico): MacBook + iPhone em GLB low-poly com vídeo na tela, girando juntos no scroll.
Alternativa C (pesada, só se a performance permitir): o "Arquivo de sites" como o arquivo de capacetes: anel 3D de telas (ver "orbit gallery" em §4); a tela em foco ganha a forma fluida em volta.

Regras de performance do 3D: GLB comprimido (Draco/meshopt via gltf-transform), texturas KTX2/WebP, vídeo ≤ 2–3 MB por loop 720p, dpr={[1, 1.75]}, PerformanceMonitor + AdaptiveDpr, frameloop="demand" quando parado, canvas pausado fora da viewport. Mobile e reduced-motion: troca por vídeo pré-renderizado do mesmo objeto (mesma estética, zero WebGL).

7. Catálogo de transições e interações (usar estes, com nome)
Entrada / preloader
Preloader com contador 000→100 em mono + barra fina no acento; ao fim, clip-path wipe vertical revelando o hero e o título entrando com Vertical Cut Reveal (linhas mascaradas, stagger 0.08).
Duração total ≤ 2,2 s; se assets já em cache, pular.
Entre páginas (Home ↔ Case)
Shared element: o card do projeto vira o hero do case (Motion layoutId ou GSAP Flip). Fundo escurece, resto sai com fade 0.3 s.
Curtain wipe em 2 camadas (acento + preto) para trocas sem elemento compartilhado.
Implementar com o router do Next (template.tsx + AnimatePresence) ou View Transitions API com fallback.
Scroll
Lenis smooth scroll (lerp ~0.1) sincronizado com o ticker do GSAP.
Pin + scrub (ScrollTrigger) para o 3D do hero e para o showreel.
Scroll horizontal pinado para os projetos (cada projeto 100vw).
Media expansion: vídeo do case cresce de card para tela cheia (ver §4).
Zoom parallax em grid de screenshots (sensação de entrar no site).
Stacked sticky cards para Serviços/Pacotes (cards empilham e o de baixo escala para 0.92 e escurece).
Text gradient scroll no manifesto: palavras acendem de cinza → branco conforme o scroll.
Marquee de palavras-chave grandes ("SITES · 3D · MOTION · LANÇAMENTOS") com velocidade ligada à velocidade do scroll (skew leve).
Hover / cursor
Cursor custom: ponto 8px + círculo que cresce e mostra o label "VER CASE" / "PLAY" sobre projetos (mix-blend difference).
Hover no projeto: imagem → vídeo em loop do site, leve tilt 3D (≤ 6°), forma fluida de acento atrás (eco do Lando).
Botões magnéticos (atração ≤ 12px, gsap.quickTo).
Scramble text em itens de menu e números de seção ao passar o mouse.
Image distortion (shader de displacement, RGB shift leve) nos thumbnails, só desktop.
Microdetalhes
Números de seção em mono que fazem scramble ao entrar na viewport.
Relógio local "São Paulo — 23:41" no header (sinal de estúdio real).
Indicador de progresso de scroll fino no topo, na cor de acento.
8. Storyboard da Home (seção por seção)
Preloader (§7).
Hero (pin ~250vh): título monumental em 2 linhas, ex.: "SITES QUE / PARAM O SCROLL." (provisório; o usuário vai refinar), o Slab 3D na frente do texto, subtítulo curto ("Design, 3D e motion para marcas que querem parecer do tamanho que são."), CTA magnético "Quero um site assim" + "Ver projetos". Giro 360° no scroll → zoom na tela → corte para Projetos.
Manifesto: um parágrafo grande com text gradient scroll (por que site bonito vende).
Projetos em destaque (scroll horizontal pinado): Vesuno → Karyven → 3–4 Conceitos. Cada slide: mockup grande com vídeo, nome gigante, tags em mono (SAAS · BRANDING · MOTION), botão "Ver case". Shared transition para /projetos/[slug].
Arquivo / Conceitos (grid 3D ou orbit gallery): todos os conceitos com hover em vídeo, filtro por nicho.
Serviços (stacked sticky cards): Site cinematográfico · Landing de lançamento · Redesign premium · Site + sistema (engenharia).
Pacotes: 3 cards (placeholder de preço "a partir de R$ —" até eu definir).
Processo: linha horizontal com 5 etapas que acendem no scroll (Descoberta → Direção de arte → Design → 3D & motion → Lançamento).
Depoimentos: só reais. Sem nenhum ainda → seção desligada por flag (SHOW_TESTIMONIALS=false).
CTA final: título gigante "VAMOS CRIAR O SEU?" + marquee + formulário curto (nome, empresa, tipo de projeto, prazo, faixa de orçamento) + WhatsApp + e-mail.
Footer: grande wordmark recortado na base da página, links, PT/EN, relógio, copyright automático.
9. Cases
Vesuno — SaaS (vesuno.com.br)
Software de gestão para clínicas odontológicas da Karyven: agenda por profissional, cadastro de pacientes, secretária com IA no WhatsApp, integração com Google Calendar. Lançamento: 11/12/2026.
Frases do produto: "Menos tarefas. Mais tempo para cuidar." / "Inteligência que simplifica".
Ângulo do case: design. Identidade "liquid" (o logo já usa esse conceito), fundos animados, calma e clareza para um público que não é técnico, landing de lançamento.
Página do case: hero com a tela do produto no Slab → seção "identidade liquid" com o shader de líquido → telas do app em stacked cards → vídeo da landing em media expansion → CTA.
Karyven — site institucional (karyven.com)
Empresa brasileira de engenharia de software e produtos digitais. "Transformamos desafios em software. Ideias em produtos digitais."
Ângulo do case: design. Wordmark minúsculo "karyven.", labels em caixa-alta, mockups de dashboard, tom sóbrio e técnico, demos conceituais com dados fictícios.
Página: hero tipográfico → grid de mockups de dashboard em zoom parallax → sistema de labels → vídeo de navegação.

Assets dos dois: eu forneço gravações de tela (MP4 1080p, 10–20 s) e screenshots. Até lá, placeholders em public/cases/vesuno/*, public/cases/karyven/*.

Conceitos (3–4, marcados como "CONCEITO" de forma visível)

Cada um com estética própria, provando versatilidade:

Conceito	Nicho	Linguagem visual	Efeito principal (§4)
Aurum Residences	imobiliária alto padrão	preto + dourado, tipografia monumental	prédio/maquete 3D girando no scroll
Clínica Lumière	estética/odonto premium	claro, calmo, editorial	liquid sculpture suave
Brasa	restaurante autoral	foto em tela cheia, editorial quente	media expansion + zoom parallax
Velocità Motors	concessionária/auto	preto puro + faixa de acento	hero scrub 360° do carro

Os conceitos podem ser páginas reais em /conceitos/[slug] (uma dobra hero + 2 seções cada). Isso é o que mais vende.

10. Assets gratuitos
HDRIs de estúdio: Poly Haven (CC0).
Modelos 3D (MacBook/iPhone genéricos, carro, prédio): Poly Haven ou Sketchfab com licença CC0/CC-BY (registrar crédito em CREDITS.md), ou modelar no Blender/Spline. Comprimir com @gltf-transform/cli.
Fontes: Google Fonts / Fontshare (gratuitas para uso comercial).
Gravações de tela dos sites: eu forneço.
11. Plano de execução (parar e me mostrar ao fim de cada fase)
Fase	Entrega	Skills a ler antes
0 — Setup	branch legacy, skills, MCPs, deps, Lenis + GSAP provider, estrutura /design	—
1 — Design system	/design/DESIGN.md, tokens Tailwind @theme, fontes, /styleguide com 3 acentos, cursor, botões magnéticos, text reveals	frontend-design, high-end-visual-design, emil-design-eng
2 — Esqueleto	todas as seções com conteúdo real/placeholder, sem 3D; remover backend	web-design-guidelines
3 — Slab 3D (protótipo)	objeto isolado em /lab/slab com vídeo na tela, forma fluida reagindo ao cursor, postprocessing; me mostrar antes de integrar	react-three-fiber, r3f-postprocessing, threejs-shaders
4 — Hero completo	preloader + hero pinado + giro 360° no scroll + corte para projetos + fallback mobile	gsap-scrolltrigger, gsap-react
5 — Projetos	scroll horizontal, hover em vídeo, cursor "VER CASE", shared transition	gsap-plugins (Flip), gsap-performance
6 — Demais seções	manifesto, serviços em stacked cards, pacotes, processo, CTA, footer	emil-design-eng
7 — Cases e conceitos	/projetos/vesuno, /projetos/karyven, /conceitos/*	—
8 — Polimento	i18n, SEO (metadata, OG por case, sitemap), Lighthouse, a11y, revisão	review-animations, impeccable, vercel-react-best-practices
12. Qualidade
tsc --noEmit, lint, build limpos.
audit:ui ampliado: além do atual, checar FPS aproximado do hero no desktop, ausência de canvas no mobile/reduced-motion, CLS do preloader, foco visível no cursor custom.
Lighthouse mobile: Performance ≥ 85, A11y ≥ 95, SEO ≥ 95. LCP < 2,5 s (o LCP é o título, não o canvas).
Tudo animado tem versão prefers-reduced-motion (sem pin longo, sem 3D, fades simples).
13. Proibido
Cara de template: hero centralizado + 3 cards com ícone + gradiente roxo.
3D que não mostra sites (esferas, blobs e partículas sem propósito).
Tema de cinema literal.
Copiar marca/fonte/texto de Apple, Lando Norris, Bugatti etc.
Depoimentos, logos de clientes, métricas ou números inventados. Conceitos sempre rotulados como conceito.
Scroll-jacking que trava o usuário; animação sem fallback; vídeo pesado sem poster.
14. Decisões tomadas (atualiza as seções acima)
- 2026-12-02 — Acento: laranja-papaia #FF6A1A (§5).
- 2026-12-02 — Sem formulário por agora (§8 CTA final): título + marquee + WhatsApp (+55 41 99795-9684) + e-mail (contato.gustavoln@gmail.com).
- 2026-12-02 — Fonte display: Clash Display. Texto: Inter Tight. Mono: JetBrains Mono (§5).
- 2026-12-02 — Relógio do header: "Curitiba — 23:41" (§7), não São Paulo.
- Frase da hero e preços seguem provisórios.
- Log completo de decisões de design: design/DESIGN.md §11.
