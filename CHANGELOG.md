# Changelog

> This project follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [Unreleased]

* feat: add `bddgen export --with-locations` to include step definition source locations ([#385](https://github.com/vitalets/playwright-bdd/issues/385)).

## [10.0.0] - 2026-12-18
* feat: opt-in `useStepIndex` for fast step matching with large Cucumber and BDD Expression step definition sets ([#407](https://github.com/vitalets/playwright-bdd/issues/407), [#408](https://github.com/vitalets/playwright-bdd/pull/408)).
* feat: step matching cache ([#409](https://github.com/vitalets/playwright-bdd/pull/409)).
* breaking: reject step definition regular expressions with the global (`g`) or sticky (`y`) flag ([#409](https://github.com/vitalets/playwright-bdd/pull/409)).
* feat: relax `arityCheck` to allow omitted parameters, optional doc strings/data tables, and shared decorated methods with different capture counts.
* breaking: remove the deprecated `junit-modern` reporter alias; replace it with `junit`.
* breaking: raise the minimum supported Playwright version from 1.44 to 1.53; support the latest stable minor and 10 previous minor releases.
* feat: add opt-in inline source maps for feature-file locations in reports and VS Code; VS Code integration requires Playwright VS Code extension v1.1.20 or later ([playwright-vscode#806](https://github.com/microsoft/playwright-vscode/pull/806)).
* feat: support test locks via step definitions and `@lock:name` tags with Playwright 1.63+ ([#404](https://github.com/vitalets/playwright-bdd/issues/404)).
* feat: add a `timeout` option to step definitions.
* feat: support opt-in BDD Expressions.
* feat: expose `$step.info`, `$step.attach()`, `$step.docString`, and `$step.dataTable`; add guarded `$step.skip()` with Cucumber reporting support ([#401](https://github.com/vitalets/playwright-bdd/issues/401), [#400](https://github.com/vitalets/playwright-bdd/pull/400)).
* feat: add native `bddgen --watch` mode.
* feat: add `lockFile` option to coordinate multiple `bddgen` processes.
* fix: bind custom parameter type transformers to the world so they can access world properties through `this`.
* fix: generate BDD projects sequentially to prevent concurrent Playwright transform-cache writes from dropping step definitions.
* fix: prevent empty attachments and stdout/stderr chunks from interrupting Cucumber report generation; preserve empty attachments and omit empty output logs ([#403](https://github.com/vitalets/playwright-bdd/issues/403)).

## [9.2.1] - 2026-09-06
* fix: support Playwright 1.63 by removing obsolete experimental component testing dependencies ([#331](https://github.com/vitalets/playwright-bdd/issues/331))

## [9.2.0] - 2026-06-18
* feat: include CI information in Cucumber reports
* fix: allow disabling step definition arity checks ([#392](https://github.com/vitalets/playwright-bdd/issues/392))

## [9.1.0] - 2026-06-13
* docs: add collapsable sections
* fix: include tags from path in Cucumber reports ([#367](https://github.com/vitalets/playwright-bdd/issues/367))
* fix: support Playwright 1.61
* fix: support `# title-format` comments above tagged `Examples` blocks ([#390](https://github.com/vitalets/playwright-bdd/issues/390))
* fix: run `AfterStep` after failed steps and expose the step failure via `$step.error` ([#383](https://github.com/vitalets/playwright-bdd/issues/383))

## [9.0.0] - 2026-06-02
* fix: validate used step definitions with strict Cucumber-compatible arity checks
* feat: add `playwright-bdd` agent skill for generating Gherkin feature files and step definitions ([#377](https://github.com/vitalets/playwright-bdd/issues/377))
* bug: fix non-ASCII characters in text attachments being garbled in the Cucumber HTML report ([#379](https://github.com/vitalets/playwright-bdd/issues/379))
* chore: upgrade Cucumber ecosystem dependencies to latest versions
  - `@cucumber/messages`: 27.x → 32.x — populate `Pickle.location` and `Attachment.timestamp` in the messages report
  - `@cucumber/gherkin`: 32.x → 39.x — `Pickle.location` is now populated natively by gherkin (since v37)
  - `@cucumber/gherkin-utils`: 9.x → 11.x
  - `@cucumber/cucumber-expressions`: 18.x → 19.x
  - `@cucumber/tag-expressions`: 6.x → 9.x
* reporter: skip attachments by default in the Cucumber JSON reporter
* reporter: make `junit` the canonical JUnit reporter and deprecate `junit-modern` alias
* reporter: add JUnit `nameFormat` option and make Cucumber-compatible testcase naming the default ([#375](https://github.com/vitalets/playwright-bdd/issues/375))
* chore: remove deprecated `enrichReporterData` option
* chore: set minimal Node.js version to 20
* chore: replace `fast-glob` with `tinyglobby` ([#366](https://github.com/vitalets/playwright-bdd/pull/366))
* perf: limit `bddgen` worker concurrency to `cpus/2` to prevent OOM in memory-constrained CI environments ([#376](https://github.com/vitalets/playwright-bdd/pull/376))
* perf: optimize pickle lookup in `FeaturesLoader` using URI-indexed map ([#376](https://github.com/vitalets/playwright-bdd/pull/376))
* feat: doc string media types added to `$step` fixture as `docStringType` ([#380](https://github.com/vitalets/playwright-bdd/issues/380))
* chore: remove the "Copy Prompt" button from Cucumber HTML report in favor of built-in copy-to-clipboard button.

## [8.5.1] - 2026-05-12
* fix: support Playwright 1.60+.

## [8.5.0] - 2026-03-13
* docs: document `defineParameterType` helper
* cli: improve verbose mode output
* bug: fix Cucumber reporter generation in VS Code runs ([#373](https://github.com/vitalets/playwright-bdd/issues/373))
* docs: improve step patterns documentation ([#368](https://github.com/vitalets/playwright-bdd/issues/368))

## [8.4.2] - 2025-11-26
* feat: support multiple step decorators on a single method ([#340](https://github.com/vitalets/playwright-bdd/issues/340))
* minor: evaluate Playwright config for better compatibility ([#352](https://github.com/vitalets/playwright-bdd/issues/352))
* setup trusted publishing

## [8.4.1] - 2025-09-03
* feat: explicitly export types ([#322](https://github.com/vitalets/playwright-bdd/issues/322), [#330](https://github.com/vitalets/playwright-bdd/issues/330))

## [8.4.0] - 2025-08-22
* improve 'Tags From Path' by excluding the `node_modules` dir from the feature's extraction method. ([#323](https://github.com/vitalets/playwright-bdd/issues/323))
* support Playwright 1.55
* increase minimal Playwright version from 1.42 to 1.44
* sort fixture names deterministically in generated files
* hide in-file BDD fixtures from the report

## [8.3.1] - 2025-06-20
* bug: enabling aiFix causes dependency cycle ([#319](https://github.com/vitalets/playwright-bdd/issues/319))

## [8.3.0] - 2025-06-05
* fix: improve snippet clearing for Fix with AI
* fix: handle closed page for Fix with AI ([#308](https://github.com/vitalets/playwright-bdd/issues/308))
* feat: prioritize steps with tags ([#300](https://github.com/vitalets/playwright-bdd/issues/300))
* feat: add `junit-modern` reporter based on [@cucumber/junit-xml-formatter](https://github.com/cucumber/junit-xml-formatter)
* feat: update Cucumber HTML reporter with new header block ([cucumber/react-components#381](https://github.com/cucumber/react-components/pull/381))
* chore: remove `@cucumber/gherkin-streams` dependency in favor of loading features with `@cucumber/gherkin`
* chore: set minimal Playwright version 1.42
* chore: release via `release-it` instead of `np`

## 8.2.1
* adopt to Playwright 1.51, improve stack trace parsing.
* hide "_" prefixed attachments.

## 8.2.0
* improve Cucumber HTML reporter to show trace without explicit `attachmentsBaseURL`.
* introduce `BeforeStep` / `AfterStep` hooks ([#280](https://github.com/vitalets/playwright-bdd/issues/280), thanks to [@the3dsandwich](https://github.com/the3dsandwich)).

## 8.1.0
* add "Fix with AI" feature
* support attachments via `testInfo.attachments.push()`
* update all dependencies

## 8.0.1
* improve `--verbose` cli output ([#197](https://github.com/vitalets/playwright-bdd/issues/197))
* fix default world in Playwright-style steps ([#255](https://github.com/vitalets/playwright-bdd/issues/255))

## 8.0.0
* support tags from path ([#217](https://github.com/vitalets/playwright-bdd/issues/217))
* support scoped step definitions by tags ([#205](https://github.com/vitalets/playwright-bdd/issues/205))
* new config option `missingSteps` to setup different behavior when step definitions are missing ([#158](https://github.com/vitalets/playwright-bdd/issues/158))
* new config option `matchKeywords` to enable keyword matching when searching for step definitions ([#221](https://github.com/vitalets/playwright-bdd/issues/221))
* add `name` and `tags` options to `BeforeAll / AfterAll` hooks ([#219](https://github.com/vitalets/playwright-bdd/issues/219))
* add hooks aliases `BeforeWorker`, `AfterWorker`, `BeforeScenario`, `AfterScenario` ([#219](https://github.com/vitalets/playwright-bdd/issues/219))
* make config option `quote` default to `"single"` to have less escapes in the generated files
* config option `featuresRoot` serves as a default directory for both `features` and `steps`, if these options are not explicitly defined
* feature: provide full localized step titles to Playwright HTML reporter ([#229](https://github.com/vitalets/playwright-bdd/issues/229), [#122](https://github.com/vitalets/playwright-bdd/issues/122))
* show background title in Playwright HTML reporter ([#122](https://github.com/vitalets/playwright-bdd/issues/122))
* use `Examples:` block name as a template for examples test titles
* preserve arg types in call-step-from-step functions ([#243](https://github.com/vitalets/playwright-bdd/issues/243))
* handle buffer in attachments ([#250](https://github.com/vitalets/playwright-bdd/issues/250))
* increase minimal Playwright version to 1.41

## 7.5.0
* support external attachments in Cucumber HTML reporter ([#182](https://github.com/vitalets/playwright-bdd/issues/182))
* support trace-viewer in Cucumber HTML reporter ([#182](https://github.com/vitalets/playwright-bdd/issues/182))
* hide BDD fixtures from Playwright HTML report ([#122](https://github.com/vitalets/playwright-bdd/issues/122))

## 7.4.2
* fix decorator typings for TypeScript consumers with `module` = `commonjs` ([#222](https://github.com/vitalets/playwright-bdd/issues/222))

## 7.4.0
* support `skipAttachments` option in `html` and `message` reporters (related to [#182](https://github.com/vitalets/playwright-bdd/issues/182))
* revert `#` subpath imports to relative paths: consumers with `(module = commonjs) + (skipLibCheck = false)` can't compile the project ([#218](https://github.com/vitalets/playwright-bdd/issues/218))

## 7.3.0
* fix: skipped scenarios break cucumber reports ([#143](https://github.com/vitalets/playwright-bdd/issues/143))
* chore: update @cucumber/html-formatter ([#213](https://github.com/vitalets/playwright-bdd/issues/213))
* chore: use import subpath from package.json for internal imports
* chore: update dependencies

## 7.2.2
* fix: provide empty world for Playwright-style steps ([#208](https://github.com/vitalets/playwright-bdd/issues/208))
* fix: improve CLI output ([#206](https://github.com/vitalets/playwright-bdd/issues/206))

## 7.2.1
* fix: show snippets even if there are no step definitions found, ([#201](https://github.com/vitalets/playwright-bdd/issues/201))
* fix: unexpected Exit Code with cucumberReporter When Setup Fails, ([#200](https://github.com/vitalets/playwright-bdd/issues/200))
* chore: set module node16 in tsconfig, remove typesVersions and add types tests

## 7.1.2
* fix: check exported test variable for manual importTestFrom, ([#196](https://github.com/vitalets/playwright-bdd/issues/196))

## 7.1.1
* fix: improve error messages when guessing importTestFrom, ([#196](https://github.com/vitalets/playwright-bdd/issues/196))
* fix: bddgen env throws if there is no @cucumber/cucumber

## 7.1.0
* fix: access to $tags fixture in non-bdd project, ([#189](https://github.com/vitalets/playwright-bdd/issues/189))
* fix: make @retries:0 special tag work, ([#187](https://github.com/vitalets/playwright-bdd/issues/187))

## 7.0.1
* improvement: dropped dependency on `chalk` and `supports-color`.

## 7.0.0
* improvement: remove dependency on Cucumber runner, see all the details in [migration guide](), ([#136](https://github.com/vitalets/playwright-bdd/issues/136))
* improvement: support custom parameter types in decorator steps, ([#112](https://github.com/vitalets/playwright-bdd/issues/112))
* improvement: manual `importTestFrom` option is replaced with automatic detection and most likely can be removed from BDD configuration, ([#46](https://github.com/vitalets/playwright-bdd/issues/46))
* improvement: introduce new function `defineBddProject()` that makes it easier to configure BDD for Playwright projects, ([#169](https://github.com/vitalets/playwright-bdd/issues/169))
* chore: set minimal Playwright version to 1.35
* chore: set minimal Node.js version to 18

## 6.6.0
* bugfix: enable run of non-bdd projects, ([#166](https://github.com/vitalets/playwright-bdd/issues/166))

## 6.5.2
* bugfix: createBdd returns Cucumber-Style Typing when using Playwright-Style, ([#163](https://github.com/vitalets/playwright-bdd/issues/163))

## 6.5.1
* chore: improve esm example, ([#164](https://github.com/vitalets/playwright-bdd/issues/164))
* bug: Cucumber reporter accesses non-existent file ([#161](https://github.com/vitalets/playwright-bdd/issues/161))

## 6.5.0
* feature: added new cucumber-style approach

## 6.4.0
* refactor: apply `@timeout` and `@slow` in runtime
* bug: fix cucumber reporters on Win

## 6.3.1
* feature: support `_` in `@timeout` tag
* fix: support Playwright 1.44 and Cucumber 10.6
* fix: Cucumber reporter doesn't work for non BDD projects ([#143](https://github.com/vitalets/playwright-bdd/issues/143))

## 6.3.0
* improvement: set scenario timeout via `test.setTimeout` instead of anonymous describe ([#139](https://github.com/vitalets/playwright-bdd/issues/139))
* feature: add `@slow` special tag ([#138](https://github.com/vitalets/playwright-bdd/issues/138))
* improvement: relax rules for guessing fixtures in decorator steps, introduce new config option `statefulPoms` for more strict checks ([#102](https://github.com/vitalets/playwright-bdd/issues/102))

## 6.2.0
* feature: add `--version` cli flag ([#134](https://github.com/vitalets/playwright-bdd/issues/134))
* feature: show step locations in unused export and in duplicate steps error ([#113](https://github.com/vitalets/playwright-bdd/issues/113))
* feature: add `$step` fixture ([#133](https://github.com/vitalets/playwright-bdd/issues/133))
* feature: add experimental support of `steps` option (related to [#94](https://github.com/vitalets/playwright-bdd/issues/94))

## 6.1.1
* fix: support stacktrace for Cucumber 10.4

## 6.1.0
* feature: add new special tags ([#123](https://github.com/vitalets/playwright-bdd/issues/123), [#126](https://github.com/vitalets/playwright-bdd/issues/126))
* feature: support new Playwright tags ([#98](https://github.com/vitalets/playwright-bdd/issues/98))
* feature: add option `--unused-steps` to `bddgen export` ([#113](https://github.com/vitalets/playwright-bdd/issues/113))
* feature: show stdout / stderr in Cucumber reports ([#116](https://github.com/vitalets/playwright-bdd/issues/116))
* feature: call step from step ([#110](https://github.com/vitalets/playwright-bdd/issues/110))
* bug: getting testInfo._runAsStep is not a function after updating to Canary playwright ([#119](https://github.com/vitalets/playwright-bdd/issues/119))

## 6.0.3
* fix timeouts in Cucumber reporters, [#107](https://github.com/vitalets/playwright-bdd/issues/107)

## 6.0.2
* fix spec generation for feature file with background without scenarios, [#104](https://github.com/vitalets/playwright-bdd/issues/104)

## 6.0.1
* fix Cucumber reporters for non-default language

## 6.0.0
* support Cucumber reporters 🎉, [#9](https://github.com/vitalets/playwright-bdd/issues/9)
* update minimal Playwright version to 1.34
* refactor docs navigation, add sidebar groups
* improve docs per users' feedback, [#90](https://github.com/vitalets/playwright-bdd/issues/90), [#93](https://github.com/vitalets/playwright-bdd/issues/93)
* make imports in the generated files use `/` on win, [#91](https://github.com/vitalets/playwright-bdd/issues/91)

## 5.8.0
* support Playwright 1.42, [#96](https://github.com/vitalets/playwright-bdd/issues/96)

## 5.7.1
* support Cucumber 10.2

## 5.7.0
* support Cucumber 10.1, [#80](https://github.com/vitalets/playwright-bdd/issues/80)

## 5.6.0
* support component tests, [#57](https://github.com/vitalets/playwright-bdd/issues/57)
* generate skipped tests with empty body, [#73](https://github.com/vitalets/playwright-bdd/issues/73)
* allow outline scenario name to be used as an examples template, [#67](https://github.com/vitalets/playwright-bdd/issues/67)
* fix empty step locations for esm
* fix duplicate steps error message, [#74](https://github.com/vitalets/playwright-bdd/issues/74)

## 5.5.0
* add support for hooks, [#15](https://github.com/vitalets/playwright-bdd/issues/15)
* add support for custom fixtures in cucumber-style steps
* enrich html-report with keywords, [#69](https://github.com/vitalets/playwright-bdd/issues/69)
* fix snippets on win for cucumber@10, [#71](https://github.com/vitalets/playwright-bdd/issues/71)

## 5.4.0
* i18n: Generate scenario outlines correctly [#60](https://github.com/vitalets/playwright-bdd/issues/60).
* Check for duplicate fixture names [#52](https://github.com/vitalets/playwright-bdd/issues/52)
* Fix flushing logs for several projects [#59](https://github.com/vitalets/playwright-bdd/issues/59)
* Support Playwright `1.39`.
* Docs: add search.

## 5.3.0
* Add support for Playwright `1.38`.
* Fix output dir clear on Windows [#49](https://github.com/vitalets/playwright-bdd/issues/49)).
* Support feature level `@fixture:` tags [#52](https://github.com/vitalets/playwright-bdd/issues/52)).

## 5.2.0

* **possibly breaking:** Introduce `featuresRoot` option to have more control of generated files structure [#44](https://github.com/vitalets/playwright-bdd/issues/44).

  This fix actually reverts simplification of `outputDir` by common parent (added in v5, see [#40](https://github.com/vitalets/playwright-bdd/issues/40)).

  *❤️ I need to admit that automatic simplification of `outputDir` structure was not the right choice. Playwright heavily relies on tests structure for storing screenshots and we should keep it as stable as possible. I don't like such reverting but better to do it now than later. Introduced `featuresRoot` allows to strictly control output structure in the same way as TypeScript controls it with [rootDir](https://www.typescriptlang.org/tsconfig#rootDir).*

  *If you use screenshots/snapshots you may need to re-save them to new paths after upgrading.*

* Add CLI command `bddgen export`.
* New [documentation website](https://vitalets.github.io/playwright-bdd/#/).
* Suppress `publishQuiet` deprecation warning for Cucumber v9.4+, see [#47](https://github.com/vitalets/playwright-bdd/issues/47)

## 5.1.1
* Hotfix for output directory structure with tags filter, see [comment](https://github.com/vitalets/playwright-bdd/issues/36#issuecomment-1667819050)

## 5.1.0
* Add `--tags` option to filter scenarios by tags expression [#36](https://github.com/vitalets/playwright-bdd/issues/36).
* Add `bddgen env` command to display environment info.

## 5.0.1
There are several breaking changes in this release. Please check carefully after upgrade.
* **breaking:** Optimize world initialization, rename `World` -> `BddWorld`, `WorldOptions` -> `BddWorldOptions`.
  *If you use these classes you may need to rename it as well*
* **breaking:** Resolve paths relative to Playwright config file, not to `process.cwd()`.
  *If you use custom Playwright config file you may need to update paths in it*
* **breaking:** Simplify generated directories structure [#40](https://github.com/vitalets/playwright-bdd/issues/40).
  *If you use snapshots you may need to re-save them in new paths*
* Improve support for several calls of `defineBddConfig()` [#39](https://github.com/vitalets/playwright-bdd/issues/39)
* Add config option `quotes` = `'single' | 'double' | 'backtick'` to control quotes style in generated tests [#34](https://github.com/vitalets/playwright-bdd/issues/34)

## 4.0.0
* Fix running several Playwright projects with shared steps [#32](https://github.com/vitalets/playwright-bdd/issues/32)
* Support decorators for defining steps [#35](https://github.com/vitalets/playwright-bdd/issues/35) (set minimal Playwright version to **1.33**)

## 3.3.0
* Fix getting location from stacktrace, [#31](https://github.com/vitalets/playwright-bdd/issues/31)
* Use built-in Playwright's loader for TS instead of `ts-node`, fixes [#27](https://github.com/vitalets/playwright-bdd/issues/27)

## 3.2.1
* Improve snippets

## 3.2.0
* Customize test titles for scenario outline [#29](https://github.com/vitalets/playwright-bdd/issues/29)
* Generate snippets for undefined steps [#17](https://github.com/vitalets/playwright-bdd/issues/17)

## 3.1.0
* Support Cucumber tags [#8](https://github.com/vitalets/playwright-bdd/issues/8)

## 3.0.2
* Fix slash in the generated import statement on windows [#26](https://github.com/vitalets/playwright-bdd/issues/26)
* Fix docs for custom fixtures [#25](https://github.com/vitalets/playwright-bdd/issues/25)
* Fix `--ui` mode [#24](https://github.com/vitalets/playwright-bdd/issues/24)
* Support `--verbose` CLI flag

## 3.0.1
Version v3 has several major updates based on the feedback.

* Added support of custom fixtures and playwright-style functions for step definitions [#11](https://github.com/vitalets/playwright-bdd/issues/11)
* Use single config file: embed Cucumber config into Playwright config [#4](https://github.com/vitalets/playwright-bdd/issues/4)
* Nice reporting: wrap each cucumber step in `test.step` [#22](https://github.com/vitalets/playwright-bdd/issues/22)
* Supported screenshots / snapshots persistence between test runs [#23](https://github.com/vitalets/playwright-bdd/issues/23)

## 2.2.0
* Run only one scenario / skip scenario [#14](https://github.com/vitalets/playwright-bdd/issues/14)
* Support "Scenario Template" keyword [#20](https://github.com/vitalets/playwright-bdd/issues/20)

## 2.1.0
* Support Gherkin i18n [#13](https://github.com/vitalets/playwright-bdd/issues/13)

## 2.0.0
* Support "Rule" keyword [#7](https://github.com/vitalets/playwright-bdd/issues/7)
* Generate test files close to Gherkin document structure [#10](https://github.com/vitalets/playwright-bdd/issues/10)

## 1.3.0
* Print parsing errors to the console while generating [#2](https://github.com/vitalets/playwright-bdd/issues/2)

## 1.2.0
* Initial public release

[unreleased]: https://github.com/vitalets/playwright-bdd/compare/v10.0.0...HEAD
[10.0.0]: https://github.com/vitalets/playwright-bdd/compare/v9.2.1...v10.0.0
[9.2.1]: https://github.com/vitalets/playwright-bdd/compare/v9.2.0...v9.2.1
[9.2.0]: https://github.com/vitalets/playwright-bdd/compare/v9.1.0...v9.2.0
[9.1.0]: https://github.com/vitalets/playwright-bdd/compare/v9.0.0...v9.1.0
[9.0.0]: https://github.com/vitalets/playwright-bdd/compare/v8.5.1...v9.0.0
[8.5.1]: https://github.com/vitalets/playwright-bdd/compare/v8.5.0...v8.5.1
[8.5.0]: https://github.com/vitalets/playwright-bdd/compare/v8.4.2...v8.5.0
[8.4.2]: https://github.com/vitalets/playwright-bdd/compare/v8.4.1...v8.4.2
[8.4.1]: https://github.com/vitalets/playwright-bdd/compare/v8.4.0...v8.4.1
[8.4.0]: https://github.com/vitalets/playwright-bdd/compare/v8.3.1...v8.4.0
[8.3.1]: https://github.com/vitalets/playwright-bdd/compare/v8.3.0...v8.3.1
[8.3.0]: https://github.com/vitalets/playwright-bdd/releases/tag/v8.3.0
