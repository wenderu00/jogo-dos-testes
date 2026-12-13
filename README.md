# Jogo dos testes

Jogo de uma página para apresentar TDD, BDD e teste de mutação num workshop, no visual do design system [@mw/ui](https://mwds.marciowendell.com.br). O jogador percorre três estações sobre uma regra de tarifa de ônibus: escreve o teste antes do código no ciclo vermelho, verde e refatorar, monta cenários Dado, Quando, Então e solta mutantes do Stryker para ver se os testes seguram. Pontos de experiência, sequência de acertos e selos; atalhos 1, 2 e 3 para escolher e Enter para avançar. O progresso fica no `localStorage` do navegador.

No ar em https://testes.marciowendell.com.br/.

## Arquivos

- `index.html`: o jogo inteiro (HTML, CSS e JavaScript inline, sem build). As fontes vêm do Google Fonts.
- `docker/nginx.conf` e `docker/csp.conf`: o nginx que serve a página dentro da imagem e a CSP.
- `scripts/servir.mjs`: servidor local mínimo, com o mesmo cabeçalho de CSP do nginx.
- `e2e/csp.spec.ts`: testes do Playwright.

## Comandos

```bash
npm ci
npm run dev     # http://localhost:4400
npm run e2e     # Playwright: hash do script na CSP, fontes, rolagem lateral e o jogo inteiro sob a CSP
```

Para ver a imagem como na VPS: `docker build -t testes . && docker run --rm -p 8080:80 testes` e abra http://localhost:8080/.

## CSP

`docker/csp.conf`, incluída no `location` do `docker/nginx.conf`. Os outros cabeçalhos de segurança (HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy) vêm do Caddy, no repositório `vps`.

Hoje está em modo só relatório (`Content-Security-Policy-Report-Only`): o navegador avisa no console e não bloqueia nada. A política libera só o `<script>` inline do `index.html`, pelo hash sha256, o CSS e as fontes do Google Fonts e estilos inline. O servidor dos testes manda o mesmo cabeçalho, e `e2e/csp.spec.ts` aplica a política em modo de bloqueio: a página precisa abrir com as três fontes e o jogo precisa chegar ao fim sem nenhuma violação.

**Mudou o script do `index.html`, muda o hash.** O teste `o hash de cada <script> inline do index.html está na CSP` falha e mostra o valor novo para colocar no `script-src` de `docker/csp.conf`.

Para passar a bloquear, troque `Content-Security-Policy-Report-Only` por `Content-Security-Policy` em `docker/csp.conf`.

## Deploy

`.github/workflows/docker.yml`: em cada PR roda os testes do Playwright e constrói a imagem, conferindo o que o nginx responde (página igual ao `index.html`, CSP, `Cache-Control`, gzip e 404 fora da raiz). Num push na `main`, o workflow reutilizável `wenderu00/workflows/.github/workflows/docker-vps.yml` publica `ghcr.io/wenderu00/testes` e atualiza o serviço `testes` na VPS (precisa dos secrets `VPS_HOST`, `VPS_USER` e `VPS_SSH_KEY`). O serviço e a rota ficam no repositório `vps`.

`hub.json` descreve o projeto para o hub (`hub.marciowendell.com.br`), junto com a topic `mwds-hub` no repositório.

## Licença

MIT ([LICENSE](LICENSE)).
