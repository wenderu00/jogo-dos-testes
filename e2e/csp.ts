import type { Page } from "@playwright/test";

/**
 * Faz a página valer a CSP de docker/csp.conf em modo que bloqueia, mesmo enquanto produção estiver em Report-Only:
 * com o cookie csp=aplicar, scripts/serve-out.mjs manda a mesma política como Content-Security-Policy.
 * Devolve a lista de violações (evento securitypolicyviolation e mensagens de CSP no console).
 */
export async function aplicarCsp(page: Page, baseURL: string | undefined) {
  if (!baseURL) throw new Error("sem baseURL");
  const violacoes: string[] = [];
  await page.context().addCookies([{ name: "csp", value: "aplicar", url: baseURL }]);

  await page.exposeFunction("__violacaoCsp", (texto: string) => violacoes.push(texto));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as Window & { __violacaoCsp?: (t: string) => void }).__violacaoCsp?.(`${e.effectiveDirective} ${e.blockedURI} (${e.disposition})`);
    });
  });
  page.on("console", (m) => {
    if (/Content Security Policy/i.test(m.text())) violacoes.push(m.text());
  });

  // Confere que o documento veio mesmo com a política que bloqueia.
  page.on("response", async (r) => {
    if (r.request().resourceType() === "document" && r.url().startsWith(baseURL) && !(await r.headerValue("content-security-policy")))
      violacoes.push(`sem Content-Security-Policy em ${r.url()}`);
  });

  return violacoes;
}
