import { expect, test } from "@playwright/test";
import { aplicarCsp } from "./csp";
import { jogarTudo } from "./jogar";

test("a página inicial abre sob a CSP, com as fontes do próprio site e sem rolagem lateral", async ({ page, baseURL }) => {
  const violacoes = await aplicarCsp(page, baseURL);
  const externos: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) externos.push(r.url());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Testes que pegam bug" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const familia of ["Bricolage Grotesque", "IBM Plex Sans", "IBM Plex Mono"])
    expect(await page.evaluate((f) => [...document.fonts].some((x) => x.family.replace(/["']/g, "") === f && x.status === "loaded"), familia), familia).toBe(true);
  // next/font baixa as fontes no build: nada sai do site na visita.
  expect(externos).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(violacoes).toEqual([]);
});

test("o jogo inteiro roda sob a CSP e termina com 2200 XP", async ({ page, baseURL }) => {
  const violacoes = await aplicarCsp(page, baseURL);
  await jogarTudo(page);
  expect(violacoes).toEqual([]);
});

test("a página 404 não viola a CSP", async ({ page, baseURL }) => {
  const violacoes = await aplicarCsp(page, baseURL);
  const resposta = await page.goto("/nao-existe/", { waitUntil: "networkidle" });
  expect(resposta?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Esta página não existe" })).toBeVisible();
  expect(violacoes).toEqual([]);
});
