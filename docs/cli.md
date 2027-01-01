# CLI

## `bddgen test` (or just `bddgen`)
Generates Playwright test files from Gherkin documents (`.feature` files).
This command is typically followed by `npx playwright test` to run the generated tests. 
It also assumes that there is a `playwright.config.(ts|js)` with one or several calls of [`defineBddConfig()`](configuration/index.md).

Examples:

* Generate and run test files using `playwright.config.ts` in the default location (working directory):
    ```
    npx bddgen && npx playwright test
    ```
    
* Use the `--tags` option to generate tests with [filtering by tags](https://cucumber.io/docs/cucumber/api/?lang=javascript#tag-expressions):
    ```
    npx bddgen --tags "@foo and not @bar" && npx playwright test
    ```

* Use the `-c` / `--config` option to set a custom config. Note: the same config should be provided to both `bddgen` and `playwright test` commands:
    ```
    npx bddgen -c path/to/playwright.config.ts && npx playwright test -c path/to/playwright.config.ts
    ```

* Use the `--watch` option to regenerate test files after changes in features, steps, or their dependencies:
    ```
    npx bddgen --watch
    ```

  Watch mode observes files with supported extensions under configured watch roots, including feature and step directories and the nearest `package.json` directory. The Playwright config file is always watched. Use [`watch.extensions`](configuration/options.md#watch) to customize supported extensions, `watch.include` for arbitrary dependencies, `watch.exclude` for exclusions, and `watch.packageRoot` to disable watching the nearest `package.json` directory. Generated output directories are always excluded.

  Concurrent `bddgen` commands targeting the same output directory are serialized. A command waits for active generation to finish instead of clearing or writing generated files concurrently.

* Use `-h` to show help:
    ```
    npx bddgen test -h
    # or to show global help
    npx bddgen -h
    ```

## `bddgen export`
Prints a list of all found step definitions. 
```
$ npx bddgen export
```
Example output:
```
Using config: playwright.config.ts
List of all steps (4):

* Given I am on todo page
* When I add todo {string}
* When I remove todo {string}
* Then visible todos count is {int}
```

Use `--with-locations` to include the source location of each step definition. Testers can use these locations to find the implementation, and AI coding agents can use them to read the step definition and any comments describing it:

```sh
npx bddgen export --with-locations
```

Paths are relative to the current working directory, followed by the line and column numbers, for example `* Given I am on todo page # steps/steps.ts:5:1`. By default, identical step texts are listed once. With `--with-locations`, identical step texts defined in different locations are listed separately, while the same definition shared by multiple projects is still listed once. The `--unused-steps` table always includes the file and line of each unused step.

#### Options
* `--config` - path to Playwright config
* `--unused-steps` - output only unused steps
* `--with-locations` - include the file, line and column of each step definition

## `bddgen clear-locks`

<div style="color: gray; font-size: 0.9em">Since <b>v10.0.0</b></div>

Removes generation and test-execution locks associated with every Playwright-BDD output directory in the current Playwright configuration:

```sh
npx bddgen clear-locks
npx bddgen clear-locks -c path/to/playwright.config.ts
```

The command removes stale and active locks without confirmation. Clearing an active lock disables coordination for the process that owns it and can allow generated files to change while tests are executing. Use it only when you intentionally want to recover or override the current lock state.

## `bddgen env`
Displays info about the current environment:
```
$ npx bddgen env
```
Example output:
```
Playwright-BDD environment info:

platform: darwin
node: v20.0.0
playwright-bdd: v5.1.1
@playwright/test: v1.36.2
@cucumber/cucumber: v9.2.0
```
