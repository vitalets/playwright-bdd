# Add fixtures

As your tests grow, you will most likely need some Playwright [fixtures](https://playwright.dev/docs/test-fixtures). This means you will use a custom `test` instance, created with `test.extend()`. For such cases, you should pass the custom test instance into the `createBdd()` function to have access to all your fixtures inside step definitions.

## 1. Create `fixtures.ts`

Create a separate `fixtures.ts` file, define your custom fixtures and export `Given / When / Then`: 

```ts
// fixtures.ts
import { test as base, createBdd } from 'playwright-bdd';

type Fixtures = {
  myFixture: string; // <-- custom fixture type
};

export const test = base.extend<Fixtures>({
  myFixture: async ({}, use) => { // <-- custom fixture implementation
    await use('foo');
  }
});

export const { Given, When, Then } = createBdd(test); // <-- export Given / When / Then
```

> Make sure to export the `test` variable, because it is used in generated test files.

## 2. Import `Given / When / Then` in step files

Now you can write step definitions with custom fixtures:

```ts
// steps.ts
import { Given, When, Then } from './fixtures';

Given('My step', async ({ myFixture }) => { // <-- step uses `myFixture`
  // ...
});
```

## Use a remote Chromium browser over CDP

For an existing Chromium browser that exposes a [CDP endpoint](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp), override the worker-scoped `browser` fixture. The built-in `context` and `page` fixtures still give each scenario a fresh context and page.

Set `BROWSER_CDP_URL` to the complete browser-level WebSocket URL. Store authenticated URLs as secrets. The [Cloudbrowser connection guide](https://cloudbrowser.tv/docs/connections) shows one way to obtain a hosted endpoint.

```ts
// fixtures.ts
import { createBdd, test as base } from 'playwright-bdd';

export const test = base.extend({
  browser: [
    async ({ playwright }, use) => {
      const endpoint = process.env.BROWSER_CDP_URL;
      if (!endpoint) {
        throw new Error('Set BROWSER_CDP_URL to a browser-level CDP WebSocket URL.');
      }

      const browser = await playwright.chromium.connectOverCDP(endpoint);
      try {
        await use(browser);
      } finally {
        await browser.close();
      }
    },
    { scope: 'worker' },
  ],
});

export const { Given, When, Then } = createBdd(test);
```

Keep importing `Given`, `When`, and `Then` from this fixture module in your step files. Start with `workers: 1` when testing against a single hosted browser. Playwright closes each scenario's context and detaches the worker's CDP connection at teardown. Manage the hosted browser's lifetime through the service that created it.
