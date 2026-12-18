# Demos para prospects

Cada empresa abordada ganha uma página em `/p/<slug>`, gerada a partir de um arquivo de configuração.

## Criar uma demo

1. Copie um arquivo de `lib/demos/data/` com o nicho certo (`odonto`, `estetica`, `arquitetura`, `imobiliaria`).
2. Preencha com os dados públicos da empresa: nome, cidade, bairro, endereço, WhatsApp, horários, nota e número de avaliações do Google.
3. Fotos: salve as fotos do perfil da empresa em `public/demos/<slug>/` e aponte em `images.hero`, `images.about` e `images.gallery`.
4. Depoimentos (`reviews`) só com avaliações reais copiadas do Google da empresa, com o primeiro nome de quem escreveu.
5. Coloque `expiresAt` (uns 30 dias depois) para a página sair do ar sozinha.
6. Importe o arquivo em `lib/demos/index.ts` e faça o push. Em cerca de 1 minuto a Vercel publica `gustavovinicius.vercel.app/p/<slug>`.

O que for omitido (serviços, etapas, chamada final) usa o texto padrão do nicho em `lib/demos/themes.ts`.

## Proteções

- Toda demo sai com `noindex, nofollow`, e `/p/` está bloqueado no `robots.txt`.
- O rodapé diz que é uma proposta não oficial feita com informações públicas.
- A barra fixa "Quero um site assim" abre o seu WhatsApp com o nome da empresa na mensagem.
- `isShowcase: true` marca os modelos fictícios do portfólio.
