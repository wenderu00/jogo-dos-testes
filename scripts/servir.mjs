import { readFileSync } from "node:fs";
import { createServer } from "node:http";

// Servidor mínimo do index.html para os testes do Playwright, com o mesmo cabeçalho de CSP que o
// nginx do container manda (docker/csp.conf), para os testes valerem para produção.
const port = Number(process.env.PORT ?? 4400);
const raiz = new URL("../", import.meta.url);

const cspConf = readFileSync(new URL("docker/csp.conf", raiz), "utf8");
const [, cspHeader, cspValue] = cspConf.match(/^add_header\s+(\S+)\s+"([^"]+)"/m) ?? [];
if (!cspHeader) throw new Error("docker/csp.conf sem add_header");

createServer((request, response) => {
  // Com o cookie csp=aplicar (os testes de CSP o definem), a mesma política em modo que bloqueia.
  const aplicar = /(?:^|;\s*)csp=aplicar(?:;|$)/.test(request.headers.cookie ?? "");
  response.setHeader(aplicar ? "Content-Security-Policy" : cspHeader, cspValue);
  const caminho = (request.url ?? "/").split("?")[0];
  if (caminho !== "/" && caminho !== "/index.html") {
    response.statusCode = 404;
    response.end();
    return;
  }
  // Lido a cada pedido: editar o index.html não exige reiniciar o servidor.
  response.setHeader("content-type", "text/html; charset=utf-8");
  response.end(readFileSync(new URL("index.html", raiz)));
}).listen(port, () => console.log(`index.html em http://localhost:${port}`));
