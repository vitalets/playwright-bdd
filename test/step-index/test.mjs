import { rmSync } from 'node:fs';
import {
  BDDGEN_CMD,
  execPlaywrightTest,
  execPlaywrightTestWithError,
  expect,
  expectCalls,
  test,
  TestDir,
} from '../_helpers/index.mjs';

const testDir = new TestDir(import.meta);
const matchCallsFile = testDir.getAbsPath('actual-reports/match-calls.json');

test.beforeEach(() => rmSync(matchCallsFile, { force: true }));

test(`${testDir.name}: selects step candidates by longest word`, () => {
  execPlaywrightTest(testDir.name, {
    cmd: BDDGEN_CMD,
    env: {
      FEATURES: 'features/indexed-step-search/indexed-step-search.feature',
      STEPS: 'features/indexed-step-search/steps.ts',
    },
  });
  expectStepMatchCalls('open LongestWord', {
    matched: ['open LongestWord'],
    tried: ['^LongestWord$', 'abcdefghij{foo|bar}', 'read LongestWord:body{DocString}'],
    skipped: [
      'open :OtherWord',
      'close OtherWord LongestWord',
      'use LongestWord via PrimaryAction/SecondaryAction',
      'choose [CommonWord first/CommonWord second]',
    ],
  });
  expectStepMatchCalls('open :OtherWord', {
    matched: ['open :OtherWord'],
    tried: ['^LongestWord$', 'abcdefghij{foo|bar}'],
    skipped: [
      'open LongestWord',
      'close OtherWord LongestWord',
      'use LongestWord via PrimaryAction/SecondaryAction',
    ],
  });
  expectStepMatchCalls('longestword', {
    matched: ['^LongestWord$'],
    tried: ['abcdefghij{foo|bar}'],
    skipped: ['open LongestWord'],
  });
  expectStepMatchCalls('bar}', {
    matched: ['abcdefghij{foo|bar}'],
    tried: ['^LongestWord$'],
    skipped: ['open LongestWord'],
  });
  expectStepMatchCalls('choose CommonWord second', {
    matched: ['choose [CommonWord first/CommonWord second]'],
    tried: [],
    skipped: ['pick {SharedWord first/SharedWord second}'],
  });
  expectStepMatchCalls('pick SharedWord second', {
    matched: ['pick {SharedWord first/SharedWord second}'],
    tried: [],
    skipped: ['choose [CommonWord first/CommonWord second]', 'read LongestWord:body{DocString}'],
  });
  const fallbackMatch = {
    matched: ['use [PrimaryAction/SecondaryAction] (OptionalWord ):parameterName{word}'],
    tried: [],
    skipped: [],
  };
  expectStepMatchCalls('use PrimaryAction value', fallbackMatch);
  expectStepMatchCalls('use SecondaryAction value', fallbackMatch);
  expectStepMatchCalls('close OtherWord LongestWord', {
    matched: ['close OtherWord LongestWord'],
    tried: ['read LongestWord:body{DocString}'],
    skipped: ['choose [CommonWord first/CommonWord second]'],
  });
  expectStepMatchCalls('read LongestWord', {
    matched: ['read LongestWord:body{DocString}'],
    tried: ['^LongestWord$'],
    skipped: ['open :OtherWord', 'close OtherWord LongestWord'],
  });
});

test(`${testDir.name}: selects step candidates by literal prefix`, () => {
  execPlaywrightTest(testDir.name, {
    cmd: BDDGEN_CMD,
    env: {
      FEATURES: 'features/literal-prefix-search/literal-prefix-search.feature',
      STEPS: 'features/literal-prefix-search/steps.ts',
    },
  });
  expectStepMatchCalls('abro as configurações "Ponto"', {
    matched: ['abro as configurações {string}'],
    tried: ['{int} itens'],
    skipped: ['abro as configurações de férias', 'fecho as configurações', '{int} lançamentos'],
  });
  expectStepMatchCalls('set 3 for setting0002', {
    matched: ['set {int} for setting0002'],
    tried: ['{int} itens'],
    skipped: ['set {int} for setting0001', 'set {int} for setting0003'],
  });
  expectStepMatchCalls('3 lançamentos', {
    matched: ['{int} lançamentos'],
    tried: ['{int} itens'],
    skipped: [
      'abro as configurações {string}',
      'abro as configurações de férias',
      'fecho as configurações',
    ],
  });
});

test(`${testDir.name}: reports ambiguous matches in registration order`, () => {
  for (const stepIndex of ['on', 'off']) {
    execPlaywrightTestWithError(
      testDir.name,
      [
        'Multiple definitions matched scenario step.',
        /'\{int\} configurações'.*\n.*'3 \{word\}'.*\n.*'3 configurações'.*\n.*'\^3 configurações\$'/,
      ],
      {
        cmd: BDDGEN_CMD,
        env: {
          FEATURES: 'features/ambiguity/ambiguity.feature',
          STEPS: 'features/ambiguity/steps.ts',
          STEP_INDEX: stepIndex,
        },
      },
    );
  }
});

test(`${testDir.name}: matches non-ASCII steps as the full scan does`, () => {
  const indexed = generateAndReadMatches({ index: true });
  expectStepMatchCalls('打开设置页面3次', {
    matched: ['打开设置页面{int}次'],
    tried: [],
    skipped: ['打开设置页面'],
  });
  const scanned = generateAndReadMatches({ index: false });
  expect(indexed).toEqual(scanned);
  expect(Object.keys(indexed)).toHaveLength(29);
  for (const matches of Object.values(indexed)) expect(matches).toHaveLength(1);
  expect(indexed['emoji 🚀']).toEqual(['emoji \uD83D{}']);
});

test(`${testDir.name}: reports NFD steps for NFC definitions as missing with and without the index`, () => {
  ['on', 'off'].forEach((stepIndex) => {
    execPlaywrightTestWithError(testDir.name, ['Missing step definitions: 2'], {
      cmd: BDDGEN_CMD,
      env: {
        FEATURES: 'features/non-ascii-steps/nfd-steps.feature',
        STEPS: 'features/non-ascii-steps/steps.ts',
        STEP_INDEX: stepIndex,
      },
    });
  });
});

test(`${testDir.name}: reports steps without a matching definition`, () => {
  execPlaywrightTestWithError(
    testDir.name,
    [
      'Missing step definitions: 2', // prettier-ignore
      "Given('I read the CatalogItem payload'",
      "Given('I wait'",
    ],
    { cmd: BDDGEN_CMD, env: { FEATURES: 'features/missing-steps.feature' } },
  );
});

test(`${testDir.name}: reports invalid Cucumber Expressions during generation`, () => {
  execPlaywrightTestWithError(
    testDir.name,
    ['broken step {noSuchType}', "Undefined parameter type 'noSuchType'"],
    {
      cmd: BDDGEN_CMD,
      env: {
        FEATURES: 'features/invalid-expression/invalid-expression.feature',
        STEPS: 'features/invalid-expression/steps.ts',
      },
    },
  );
});

test(`${testDir.name}: runs the matched steps with their captured arguments`, () => {
  const output = execPlaywrightTest(testDir.name, {
    env: { FEATURES: 'features/captured-arguments.feature' },
  });
  expectCalls('worker 0: ', output, [
    'CatalogItem field: Amount',
    'CatalogItem payload: first',
    'CatalogItem payload: second',
  ]);
});

function generateAndReadMatches({ index }) {
  rmSync(matchCallsFile, { force: true });
  execPlaywrightTest(testDir.name, {
    cmd: BDDGEN_CMD,
    env: {
      FEATURES: 'features/non-ascii-steps/non-ascii-steps.feature',
      STEPS: 'features/non-ascii-steps/steps.ts',
      STEP_INDEX: index ? 'on' : 'off',
    },
  });
  const calls = JSON.parse(testDir.getFileContents(matchCallsFile));
  return Object.fromEntries(
    Object.entries(calls).map(([step, patterns]) => [
      step,
      Object.keys(patterns).filter((pattern) => patterns[pattern].matches > 0),
    ]),
  );
}
function expectStepMatchCalls(stepText, { matched, tried, skipped }) {
  const calls = JSON.parse(testDir.getFileContents(matchCallsFile));
  expectPatterns(matched, 'matched', { calls: 1, matches: 1 });
  expectPatterns(tried, 'tried', { calls: 1, matches: 0 });
  expectPatterns(skipped, 'skipped', undefined);

  function expectPatterns(patterns, outcome, counts) {
    patterns.forEach((pattern) => {
      expect(calls[stepText]?.[pattern], `${stepText} → ${pattern} (${outcome})`).toEqual(counts);
    });
  }
}
