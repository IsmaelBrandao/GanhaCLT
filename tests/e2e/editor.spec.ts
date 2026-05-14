import { expect, test } from "@playwright/test";

test("creates and edits a resume in local mode", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cadastrar" }).click();
  await page.getByLabel("Email").fill(`demo-${Date.now()}@ganhaclt.local`);
  await page.getByLabel("Senha").fill("123456");
  await page.locator('button[type="submit"]').click();

  await page.getByRole("button", { name: "Novo currículo" }).click();
  await expect(page.getByLabel("Título do currículo")).toBeVisible();
  await expect(page.locator(".template-sidebar .resume-main .contact-row")).toHaveCount(0);
  const headingBox = await page.locator(".template-sidebar .resume-main .resume-heading h1").boundingBox();
  expect(headingBox?.height ?? 0).toBeLessThan(45);
  await page.getByLabel("Nome completo").fill("Maria Souza");
  await expect(page.locator(".resume-sheet")).toContainText("Maria Souza");
  await expect(page.getByText(/Cabe no A4|ajuste nivel/)).toBeVisible();
});

test("keeps the sidebar template styled in print mode", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cadastrar" }).click();
  await page.getByLabel("Email").fill(`print-${Date.now()}@ganhaclt.local`);
  await page.getByLabel("Senha").fill("123456");
  await page.locator('button[type="submit"]').click();

  await page.getByRole("button", { name: "Novo currículo" }).click();
  await expect(page.locator(".resume-sheet")).toHaveCount(1);

  await page.emulateMedia({ media: "print" });
  const sidebarStyles = await page.locator(".resume-sidebar").evaluate((element) => {
    const styles = window.getComputedStyle(element);
    return {
      backgroundColor: styles.backgroundColor,
      borderRightStyle: styles.borderRightStyle,
      borderRightColor: styles.borderRightColor,
      color: styles.color,
    };
  });

  expect(sidebarStyles.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(sidebarStyles.backgroundColor).not.toBe("rgb(255, 255, 255)");
  expect(sidebarStyles.color).toBe("rgb(255, 255, 255)");
});

test("creates the aviation resume template", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cadastrar" }).click();
  await page.getByLabel("Email").fill(`aviacao-${Date.now()}@ganhaclt.local`);
  await page.getByLabel("Senha").fill("123456");
  await page.locator('button[type="submit"]').click();

  await page.getByRole("button", { name: /Aviação Completo/ }).click();
  await expect(page.getByLabel("Título do currículo")).toHaveValue("Currículo aviação");
  await expect(page.locator(".resume-sheet")).toContainText("Documentos");
  await expect(page.locator(".resume-sheet")).toContainText("Curso de Comissária de Voo");
});
