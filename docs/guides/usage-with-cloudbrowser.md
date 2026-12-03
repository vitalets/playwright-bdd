# Usage with Cloudbrowser

You can run Playwright-BDD tests against a hosted Chrome browser provided by
[Cloudbrowser](https://cloudbrowser.tv/).

Playwright Test normally launches a local browser through its `browser`
fixture. Override that fixture with `chromium.connectOverCDP()` to use a
remote browser instead. Playwright Test still creates its own context and page
for each test, so tests keep the normal isolation behavior.

#### 1. Create a browser and CDP link

Create a browser in Cloudbrowser, then create a CDP link and copy its complete
browser-level `wss://` URL. The browser must be running when the test starts.

See the [Cloudbrowser connection guide](https://cloudbrowser.tv/docs/connections)
for the current steps.

Keep the CDP URL outside source control, for example in an environment
variable:

```bash
export BROWSER_CDP_URL="wss://..."
```

#### 2. Override the `browser` fixture

Use the `test` export from `playwright-bdd`, extend it, and pass the extended
test to `createBdd()`:

```ts
// features/steps.ts
import { expect } from '@playwright/test';
import { createBdd, test as base } from 'playwright-bdd';

export const test = base.extend({
  browser: async ({ playwright }, use) => {
    const endpoint = process.env.BROWSER_CDP_URL;
    if (!endpoint) {
      throw new Error('BROWSER_CDP_URL is required');
    }

    const browser = await playwright.chromium.connectOverCDP(endpoint);
    await use(browser);
    await browser.close();
  },
});

const { Given, Then } = createBdd(test);

Given('I open the hosted page', async ({ page }) => {
  await page.goto('https://example.com');
});

Then('the page title is {string}', async ({ page }, title: string) => {
  await expect(page).toHaveTitle(title);
});
```

#### 3. Run the tests

```bash
npx bddgen
npx playwright test
```

With `BROWSER_CDP_URL` set to a running Cloudbrowser WSS endpoint, Playwright
connects over CDP and creates isolated test contexts on that browser. Closing
the client does not pause or delete the provider-managed browser, so manage
its lifecycle separately when testing is complete.
