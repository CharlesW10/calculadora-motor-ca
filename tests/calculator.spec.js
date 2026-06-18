const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('calculadora abre, filtra, calcula, exporta, importa e resiste ao localStorage', async ({ page, context }) => {
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.addInitScript(() => {
    localStorage.setItem('motor_ca_web_motores_v1', '{json invalido');
  });

  await page.goto(process.env.BASE_URL || '/');
  await expect(page).toHaveTitle(/Motor CA/);
  await expect(page.locator('.tabbtn', { hasText: 'Calculadora' })).toBeVisible();
  await expect(page.locator('.tabbtn', { hasText: 'Biblioteca' })).toBeVisible();
  await expect(page.locator('#dbCount')).toContainText('motores na biblioteca');

  await page.locator('.tabbtn', { hasText: 'Biblioteca' }).click();
  await expect(page.locator('#motorTable tbody tr')).toHaveCount(35);
  await page.selectOption('#bFab', 'WEG');
  await expect(page.locator('#motorTable tbody tr').first()).toContainText('WEG');
  await page.fill('#bSearch', 'W22 IE3');
  await expect(page.locator('#motorTable tbody tr').first()).toContainText('W22 IE3');
  await page.locator('#motorTable tbody tr').first().click();
  await expect(page.locator('#techSummary')).toContainText('WEG');

  await page.locator('.tabbtn', { hasText: 'Calculadora' }).click();
  await page.selectOption('#cFab', 'WEG');
  await page.selectOption('#cTipo', 'Gaiola');
  await page.selectOption('#cPolos', '4');
  await page.selectOption('#cPot', '1');
  await page.locator('#btnFill').click();
  await expect(page.locator('#calc')).toHaveClass(/active/);
  await expect(page.locator('#cv')).not.toHaveValue('');
  await page.fill('#nr', '1740');
  await page.fill('#im', '4.0');
  await page.fill('#vm', '220');
  await page.fill('#temp', '55');
  await page.fill('#vib', '1.2');
  await page.fill('#fp_m', '0.82');
  await page.locator('#btnCalc').click();

  const pageText = await page.locator('body').innerText();
  expect(pageText).toContain('Velocidade Síncrona');
  expect(pageText).toContain('Escorregamento');
  expect(pageText).toContain('Freq. Rotor');
  expect(pageText).toContain('Potência Entrada');
  expect(pageText).toContain('Torque');
  expect(pageText).toContain('Carga Atual');
  expect(pageText).toMatch(/OPERAÇÃO NORMAL|ATENÇÃO|CRÍTICO/);
  expect(pageText).not.toMatch(/NaN|undefined|Infinity/);

  await expect(page.locator('#r_ns')).toHaveText(/^\d+/);
  await expect(page.locator('#r_s_pct')).toHaveText(/^\d/);
  await expect(page.locator('#r_fr')).toHaveText(/^\d/);
  await expect(page.locator('#r_pin')).toHaveText(/^\d/);
  await expect(page.locator('#r_torque')).toHaveText(/^\d/);
  await expect(page.locator('#r_carga')).toHaveText(/^\d/);

  await page.locator('.tabbtn', { hasText: 'Biblioteca' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btnExport').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('motores_motor_ca.json');
  const exportedPath = await download.path();
  const exported = JSON.parse(fs.readFileSync(exportedPath, 'utf8'));
  expect(Array.isArray(exported)).toBe(true);
  expect(exported.length).toBeGreaterThan(0);

  const importFile = path.join(__dirname, 'import-fixture.json');
  fs.writeFileSync(importFile, JSON.stringify(exported.slice(0, 2), null, 2));
  page.once('dialog', async (dialog) => {
    expect(dialog.message()).toContain('Importado com sucesso');
    await dialog.accept();
  });
  await page.setInputFiles('#importFile', importFile);
  await expect(page.locator('#dbCount')).toContainText('2 motores na biblioteca');

  await context.storageState();
  expect(consoleErrors.filter((line) => !line.includes('favicon')).join('\n')).toBe('');
});
