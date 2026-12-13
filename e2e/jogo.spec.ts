import { expect, test } from "@playwright/test";

test("os destaques dos títulos são texto amarelo, sem fundo", async ({ page }) => {
  await page.goto("/");
  const destaque = page.getByRole("heading", { name: "Testes que pegam bug" }).getByText("pegam bug");
  const estilo = await destaque.evaluate((el) => {
    const c = getComputedStyle(el);
    const raiz = getComputedStyle(document.documentElement);
    const cor = document.createElement("span");
    cor.style.color = raiz.getPropertyValue("--mw-accent-text");
    document.body.append(cor);
    const esperada = getComputedStyle(cor).color;
    cor.remove();
    return { color: c.color, background: c.backgroundColor, esperada };
  });
  expect(estilo.color).toBe(estilo.esperada);
  expect(estilo.background).toBe("rgba(0, 0, 0, 0)");
});

test("errar mostra a explicação, zera a sequência e o acerto depois vale 40 XP", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Começar pela estação 1" }).click();
  await page.keyboard.press("1");
  await expect(page.locator('[data-feedback="bad"]')).toContainText("Ainda não");
  await expect(page.getByRole("button", { name: /Escrever a função calcularTarifa/ })).toBeDisabled();
  await page.keyboard.press("3");
  await expect(page.locator('[data-feedback="ok"]')).toBeVisible();
  await expect(page.getByTestId("xp")).toHaveText("40");
});

test("o progresso fica salvo ao recarregar e Recomeçar zera depois de confirmar", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Enter");
  await page.keyboard.press("3");
  await expect(page.getByTestId("xp")).toHaveText("100");
  await page.reload();
  await expect(page.getByTestId("xp")).toHaveText("100");
  await expect(page.getByRole("heading", { name: /o teste vem primeiro/ })).toBeVisible();

  const recomecar = page.getByRole("button", { name: "Recomeçar" });
  await recomecar.click();
  await expect(page.getByRole("button", { name: "Confirmar?" })).toBeVisible();
  await page.getByRole("button", { name: "Confirmar?" }).click();
  await expect(page.getByTestId("xp")).toHaveText("0");
  await expect(page.getByRole("heading", { name: "Testes que pegam bug" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Começar pela estação 1" })).toBeVisible();
});

test("o botão Tela cheia entra e sai da tela cheia", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Tela cheia" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await page.getByRole("button", { name: "Tela cheia" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
});
