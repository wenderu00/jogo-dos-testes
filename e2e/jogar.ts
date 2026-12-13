import { expect, type Page } from "@playwright/test";

// Escolhe pela tecla 1, 2 ou 3 e espera a explicação de acerto.
export async function escolher(page: Page, tecla: number) {
  await page.keyboard.press(String(tecla));
  await expect(page.locator('[data-feedback="ok"]')).toBeVisible();
}

/** Joga as três estações só pelo teclado, acertando tudo de primeira, até o placar final. */
export async function jogarTudo(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Testes que pegam bug" })).toBeVisible();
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
}
