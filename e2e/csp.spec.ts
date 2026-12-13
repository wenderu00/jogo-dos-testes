import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { aplicarCsp } from "./csp";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const csp = readFileSync(new URL("../docker/csp.conf", import.meta.url), "utf8");

test("o hash de cada <script> inline do index.html está na CSP", () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  expect(scripts.length).toBeGreaterThan(0);
  for (const corpo of scripts) {
    const hash = `'sha256-${createHash("sha256").update(corpo).digest("base64")}'`;
    expect(csp, `troque o hash do script-src em docker/csp.conf por ${hash}`).toContain(hash);
  }
  // Atributos on*= (onclick etc.) não passam pelo hash: a CSP os bloquearia.
  expect(html).not.toMatch(/<[^>]+\son[a-z]+\s*=/i);
});

test("a página inicial abre sob a CSP, com as fontes do Google e sem rolagem lateral", async ({ page, baseURL }) => {
  const violacoes = await aplicarCsp(page, baseURL);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Testes que pegam bug" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const fonte of ["800 20px 'Bricolage Grotesque'", "17px 'IBM Plex Sans'", "14px 'IBM Plex Mono'"])
    expect(await page.evaluate((f) => document.fonts.check(f), fonte), fonte).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(violacoes).toEqual([]);
});

// Joga as três estações pelos atalhos de teclado, acertando tudo de primeira.
async function escolher(page: Page, tecla: number) {
  await page.keyboard.press(String(tecla));
  await expect(page.locator(".fb.ok")).toBeVisible();
}

test("o jogo inteiro roda sob a CSP e termina com 2200 XP", async ({ page, baseURL }) => {
  const violacoes = await aplicarCsp(page, baseURL);
  await page.goto("/");
  await page.keyboard.press("Enter");

  // Estação 1: TDD, oito perguntas.
  for (const tecla of [3, 2, 2, 1, 3, 3, 1, 2]) {
    await escolher(page, tecla);
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "Ciclo completo" })).toBeVisible();
  await page.keyboard.press("Enter");

  // Estação 2: BDD, três cenários de Dado, Quando e Então. A opção certa gira de posição.
  for (let c = 0; c < 3; c++)
    for (let s = 0; s < 3; s++) {
      await escolher(page, ((c + s) % 3) + 1);
      await page.keyboard.press("Enter");
    }
  await expect(page.getByRole("heading", { name: /viram teste/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Tradutor do negócio" })).toBeVisible();
  await page.keyboard.press("Enter");

  // Estação 3: mutação.
  await page.keyboard.press("2");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Palpite certo")).toBeVisible();
  await page.keyboard.press("Enter");
  await escolher(page, 2);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.getByText("8 de 8 mortos", { exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Caçador de mutantes" })).toBeVisible();
  await page.keyboard.press("Enter");

  await expect(page.getByText("2200 XP", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Guardião da qualidade" })).toBeVisible();
  expect(violacoes).toEqual([]);
});
