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

test(`${testDir.name}: matches non-ASCII steps as the full scan does`, () => {
  const indexed = generateAndReadMatches({ index: true });
  const scanned = generateAndReadMatches({ index: false });
  expect(indexed).toEqual(scanned);
  expect(indexed).toEqual(
    Object.fromEntries(NON_ASCII_MATCHES.map(([step, pattern]) => [step, [pattern]])),
  );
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

const nfd = (text) => text.normalize('NFD');

// [step text, the only definition it matches], one or two per script.
const NON_ASCII_MATCHES = [
  ['die Größenänderung 3 übernehmen', 'die Größenänderung {int} übernehmen'],
  [
    '2 Straßenverkehrsordnungsänderungen geprüft',
    '{int} Straßenverkehrsordnungsänderungen geprüft',
  ],
  ["l'été commence à 9 heures", "l'été commence à {int} heures"],
  ['4 œuvres complètes reçues', '{int} œuvres complètes reçues'],
  ['el niño come 3 piñas', 'el niño come {int} piñas'],
  ['7 compañías españolas', '{int} compañías españolas'],
  ['открыть настройки "профиль"', 'открыть настройки {string}'],
  ['5 пользователей добавлено', '{int} пользователей добавлено'],
  ['άνοιξε τις ρυθμίσεις "προφίλ"', 'άνοιξε τις ρυθμίσεις {string}'],
  ['6 χρήστες προστέθηκαν', '{int} χρήστες προστέθηκαν'],
  ['افتح الإعدادات "الملف"', 'افتح الإعدادات {string}'],
  ['8 مستخدمين جدد', '{int} مستخدمين جدد'],
  ['פתח את ההגדרות "פרופיל"', 'פתח את ההגדרות {string}'],
  ['9 משתמשים חדשים', '{int} משתמשים חדשים'],
  ['打开设置页面3次', '打开设置页面{int}次'],
  ['5个用户已添加到系统中', '{int}个用户已添加到系统中'],
  ['設定画面を開く2回', '設定画面を開く{int}回'],
  ['4人のユーザーを追加しました', '{int}人のユーザーを追加しました'],
  ['설정 페이지를 엽니다 1', '설정 페이지를 엽니다 {int}'],
  ['3명의 사용자가 추가되었습니다', '{int}명의 사용자가 추가되었습니다'],
  ['सेटिंग्स खोलें 2', 'सेटिंग्स खोलें {int}'],
  ['6 उपयोगकर्ताओं को जोड़ा गया', '{int} उपयोगकर्ताओं को जोड़ा गया'],
  ['เปิดการตั้งค่า 4', 'เปิดการตั้งค่า {int}'],
  ['2 ผู้ใช้งานที่เพิ่มเข้ามา', '{int} ผู้ใช้งานที่เพิ่มเข้ามา'],
  ['🚀 launch 3', '🚀 launch {int}'],
  ['5 👩‍💻 deployments 𝒳𝒴𝒵', '{int} 👩‍💻 deployments 𝒳𝒴𝒵'],
  [nfd('café 3'), nfd('café {int}')],
  [nfd('2 résumés envoyés'), nfd('{int} résumés envoyés')],
];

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
