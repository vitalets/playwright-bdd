import { expect } from '@playwright/test';
import { test, TestDir, normalize, execPlaywrightTest, BDDGEN_CMD } from '../_helpers/index.mjs';

const testDir = new TestDir(import.meta);

test(`${testDir.name} (all steps)`, () => {
  const stdout = execPlaywrightTest(testDir.name, `${BDDGEN_CMD} export`);
  expect(stdout).toContain('Using config: playwright.config.ts');
  expect(stdout).toContain('List of all steps (6):');

  expect(stdout).toContain('* Given I am on todo page');
  expect(stdout).toContain('* When I add todo {string}');
  expect(stdout).toContain('* Then visible todos count is (\\d+)');
  expect(stdout).toContain('* When some step');
  expect(stdout).toContain('* Given I am on another todo page');
  expect(stdout).toContain('* Given TodoPage: step');
});

test(`${testDir.name} (all steps with locations)`, () => {
  const stdout = execPlaywrightTest(testDir.name, `${BDDGEN_CMD} export --with-locations`);
  expect(stdout).toContain('List of all steps (7):');

  const exported = stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('* '));
  expect(exported).toEqual(
    expect.arrayContaining([
      `* Given I am on todo page # ${normalize('steps/steps.ts')}:5:1`,
      `* When I add todo {string} # ${normalize('steps/steps.ts')}:9:1`,
      `* Then visible todos count is (\\d+) # ${normalize('steps/steps.ts')}:13:1`,
      `* When some step # ${normalize('steps/steps.ts')}:17:1`,
      `* Given I am on another todo page # ${normalize('steps/steps2.ts')}:5:1`,
      `* When I add todo {string} # ${normalize('steps/steps2.ts')}:10:1`,
    ]),
  );
  expect(exported).toHaveLength(7);
  expect(new Set(exported).size).toBe(7);
  expect(
    exported.some((line) =>
      line.startsWith(`* Given TodoPage: step # ${normalize('steps/TodoPage.ts')}:`),
    ),
  ).toBe(true);
});

test(`${testDir.name} (default output omits locations)`, () => {
  const stdout = execPlaywrightTest(testDir.name, `${BDDGEN_CMD} export`);
  expect(stdout).toContain('List of all steps (6):');
  expect(stdout).not.toContain(normalize('steps/steps.ts'));
  expect(stdout).not.toContain(normalize('steps/steps2.ts'));
});

test(`${testDir.name} (unused steps)`, () => {
  const stdout = execPlaywrightTest(testDir.name, `${BDDGEN_CMD} export --unused-steps`);
  expect(stdout).toContain('Using config: playwright.config.ts');
  expect(stdout).toContain(`Unused steps (5):`);

  expect(stdout).toContain('When I add todo {string}'); // twice
  expect(stdout).toContain('When some step');
  expect(stdout).toContain('Given I am on another todo page');
  expect(stdout).toContain('Given TodoPage: step');

  // locations
  expect(stdout).toContain(normalize('steps/steps.ts:9'));
  expect(stdout).toContain(normalize('steps/steps.ts:17'));
  expect(stdout).toContain(normalize('steps/steps2.ts:5'));
  expect(stdout).toContain(normalize('steps/steps2.ts:10'));
  expect(stdout).toContain(normalize('steps/TodoPage.ts:7'));
});
