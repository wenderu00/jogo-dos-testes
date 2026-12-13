# Jogo dos testes

Jogo de uma página para apresentar TDD, BDD e teste de mutação num workshop, feito com o design system [@mw/ui](https://mwds.marciowendell.com.br). O jogador percorre três estações sobre uma regra de tarifa de ônibus: escreve o teste antes do código no ciclo vermelho, verde e refatorar, monta cenários Dado, Quando, Então e solta mutantes do Stryker para ver se os testes seguram. Pontos de experiência, sequência de acertos e selos; atalhos 1, 2 e 3 para escolher e Enter para avançar, tela cheia e recomeçar no topo. O progresso fica no `localStorage` do navegador.

No ar em https://testes.marciowendell.com.br/.

## Stack

Next.js (App Router) com export estático, React 19, Tailwind CSS v4 e os componentes do @mw/ui, no mesmo padrão de [mw-onibus-jaboatao](https://github.com/wenderu00/mw-onibus-jaboatao). As fontes (Bricolage Grotesque, IBM Plex Sans e Mono) vêm do `next/font`, baixadas no build: a visita não sai do site.

Os componentes do DS entram pelo registry do shadcn, com o namespace `@marcio` do `components.json`:

```bash
npx shadcn@latest add @marcio/button
```

Os arquivos de `components/ui/`, `lib/utils.ts` e os tokens do `app/globals.css` vêm do registry e não são editados à mão: o próximo `add` os reescreve. O que é do jogo fica em `app/jogo.css` (as animações de erro e do mutante), `components/jogo/` e `lib/jogo/`.

## Arquivos

- `app/page.tsx` e `app/layout.tsx`: a página única, com as fontes, o script do tema e o `Toaster`.
- `components/jogo/jogo.tsx`: estado, atalhos de teclado, foco, cabeçalho com XP, tela cheia e recomeçar.
- `components/jogo/{mapa,tdd,bdd,mutacao,final}.tsx`: as telas; `pecas.tsx`, as peças comuns (opções, editor, selos).
- `lib/jogo/dados.ts`: perguntas das três estações, testes e mutantes simulados. `lib/jogo/estado.ts`: estado salvo e pontuação. `lib/jogo/jogo.test.ts`: testes da lógica (Vitest).
- `docker/nginx.conf` e `docker/csp.conf`: o nginx que serve o `out/` dentro da imagem e a CSP.
- `scripts/serve-out.mjs`: servidor local do `out/`, com o mesmo cabeçalho de CSP do nginx.
- `e2e/`: testes do Playwright.

## Comandos

```bash
npm ci
npm run dev     # http://localhost:3000
npm run lint
npm test        # Vitest: perguntas, mutantes e placar
npm run build   # export estático em out/
npm run e2e     # Playwright sobre o out/: CSP, fontes, destaques, salvar e recomeçar, tela cheia e o jogo inteiro
```

Para ver a imagem como na VPS: `docker build -t testes . && docker run --rm -p 8080:80 testes` e abra http://localhost:8080/.

## CSP

`docker/csp.conf`, incluída em cada `location` do `docker/nginx.conf`. Os outros cabeçalhos de segurança (HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy) vêm do Caddy, no repositório `vps`.

Hoje está em modo só relatório (`Content-Security-Policy-Report-Only`): o navegador avisa no console e não bloqueia nada. A política libera só o próprio site: os chunks do Next, os scripts inline do export estático (`'unsafe-inline'`, sem nonce nem hash fixo num site estático), estilos inline e as fontes servidas pelo site. O servidor dos testes manda o mesmo cabeçalho, e `e2e/csp.spec.ts` aplica a política em modo de bloqueio: a página precisa abrir com as três fontes, sem nenhum pedido para fora do site, e o jogo precisa chegar ao fim sem nenhuma violação.

Para passar a bloquear, troque `Content-Security-Policy-Report-Only` por `Content-Security-Policy` em `docker/csp.conf`.

## Deploy

`.github/workflows/docker.yml`: em cada PR roda lint, tipos, Vitest, build e Playwright, e constrói a imagem, conferindo o que o nginx responde (a página, CSP, `Cache-Control`, gzip, cache longo dos chunks do Next e 404 fora da raiz). Num push na `main`, o workflow reutilizável `wenderu00/workflows/.github/workflows/docker-vps.yml` publica `ghcr.io/wenderu00/testes` e atualiza o serviço `testes` na VPS, sem basePath (precisa dos secrets `VPS_HOST`, `VPS_USER` e `VPS_SSH_KEY`). O serviço e a rota ficam no repositório `vps`.

`hub.json` descreve o projeto para o hub (`hub.marciowendell.com.br`), junto com a topic `mwds-hub` no repositório.

## Licença

MIT ([LICENSE](LICENSE)).
