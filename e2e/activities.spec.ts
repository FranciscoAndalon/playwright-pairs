import { expect, test, type Page, type TestInfo } from '@playwright/test';

const mercadoLibreMexicoUrl = 'https://www.mercadolibre.com.mx/';
const todoMvcUrl = 'https://demo.playwright.dev/todomvc/#/';

async function mountLocatorLab(page: Page) {
  await page.evaluate(() => {
    if (document.getElementById('locator-lab')) {
      return;
    }

    const lab = document.createElement('section');
    lab.id = 'locator-lab';
    lab.setAttribute('aria-label', 'Locator lab');
    lab.innerHTML = `
      <button type="button">Lab primary action</button>
      <p>Lab text target</p>
      <label for="lab-input">Lab input</label>
      <input id="lab-input" placeholder="Type demo text" />
      <button type="button" title="Lab tooltip">Tooltip button</button>
      <img alt="Lab mascot" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
      <div data-testid="lab-marker">Lab marker</div>
    `;

    document.body.appendChild(lab);
  });
}

async function mountMercadoLibrePlaceholder(page: Page) {
  await page.evaluate(() => {
    if (document.getElementById('mercado-libre-placeholder-lab')) {
      return;
    }

    const input = document.createElement('input');
    input.id = 'mercado-libre-placeholder-lab';
    input.placeholder = 'MercadoLibre demo placeholder';
    input.setAttribute('aria-label', 'MercadoLibre demo placeholder');
    input.style.position = 'fixed';
    input.style.left = '8px';
    input.style.bottom = '8px';
    input.style.zIndex = '9999';
    input.style.background = '#ffffff';
    input.style.color = '#111111';
    document.body.appendChild(input);

    const image = document.createElement('img');
    image.id = 'mercado-libre-alt-lab';
    image.alt = 'MercadoLibre demo alt';
    image.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    image.style.position = 'fixed';
    image.style.left = '8px';
    image.style.bottom = '40px';
    image.style.width = '1px';
    image.style.height = '1px';
    image.style.zIndex = '9999';
    document.body.appendChild(image);
  });
}

test.describe('Activity 1 - MercadoLibre', { tag: '@activity1' }, () => {
  test('uses the 7 recommended locators on MercadoLibre Mexico', async ({ page }) => {
    await page.goto(mercadoLibreMexicoUrl);
    await mountMercadoLibrePlaceholder(page);

    await expect(page).toHaveTitle(/Mercado Libre/);
    await expect(page.getByRole('button', { name: 'Buscar' })).toBeVisible();
    await expect(page.getByTestId('text:main-text')).toBeVisible();
    await expect(page.getByAltText('MercadoLibre demo alt')).toBeVisible();
    await expect(page.getByText('Beneficios exclusivos desde 49 pesos y 90 centavos por mes.')).toBeVisible();
    await expect(page.getByLabel('Ingresa lo que quieras encontrar')).toBeVisible();
    await expect(page.getByPlaceholder('MercadoLibre demo placeholder')).toBeVisible();
    await expect(page.getByTitle('Carrito')).toBeVisible();
  });
});

test.describe('Activity 2 - TodoMVC', { tag: '@activity2' }, () => {
  test('adds a todo with auto-waiting actions @smoke', { tag: '@smoke' }, async ({ page }, testInfo: TestInfo) => {
    await page.goto(todoMvcUrl);

    const todoInput = page.getByPlaceholder('What needs to be done?');
    await todoInput.fill('Buy milk');
    await todoInput.press('Enter');

    await expect(page.getByText('Buy milk')).toBeVisible();
    await expect(page.getByRole('list').first().getByRole('listitem')).toHaveCount(1);

    const screenshotPath = testInfo.outputPath('todomvc-add-todo.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    await testInfo.attach('todo screenshot', {
      path: screenshotPath,
      contentType: 'image/png',
    });
  });

  test.fail('documents a missing todo item @known-bug', { tag: '@known-bug' }, async ({ page }) => {
    await page.goto(todoMvcUrl);

    await expect(page.getByText('This todo does not exist')).toBeVisible();
  });

  test.fixme('mobile layout check is deferred @mobile', { tag: '@mobile' }, async ({ page }) => {
    await page.goto(todoMvcUrl);
    await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
  });

  test.slow('covers the remaining recommended locators in a locator lab @locators', { tag: '@locators' }, async ({ page }) => {
    test.slow();

    await page.goto(todoMvcUrl);
    await mountLocatorLab(page);

    await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
    await expect(page.getByText('Double-click to edit a todo')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Lab primary action' })).toBeVisible();
    await expect(page.getByLabel('Lab input')).toBeVisible();
    await expect(page.getByPlaceholder('Type demo text')).toBeVisible();
    await expect(page.getByTitle('Lab tooltip')).toBeVisible();
    await expect(page.getByAltText('Lab mascot')).toBeVisible();
    await expect(page.getByTestId('lab-marker')).toHaveText('Lab marker');

    await page.getByRole('button', { name: 'Lab primary action' }).click();
    await page.getByLabel('Lab input').fill('updated value');
    await page.getByPlaceholder('Type demo text').press('Tab');
  });

  test('marks and clears todos with non-retrying, negative, and soft assertions @regression', { tag: '@regression' }, async ({ page }) => {
    await page.goto(todoMvcUrl);

    const todoInput = page.getByPlaceholder('What needs to be done?');
    await todoInput.fill('Read docs');
    await todoInput.press('Enter');

    const todoItem = page.getByRole('listitem').first();
    const todoCheckbox = todoItem.getByRole('checkbox');

    await todoCheckbox.check();

    const todoItemClass = await todoItem.getAttribute('class');
    expect(todoItemClass).toContain('completed');

    await expect(page.getByText('Missing todo')).not.toBeVisible();
    await expect.soft(page.getByText('Read docs')).toBeVisible();

    await todoCheckbox.uncheck();
    await expect(todoCheckbox).not.toBeChecked();
  });
});