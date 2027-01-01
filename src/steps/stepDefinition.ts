/**
 * Step definition class.
 */

import { CucumberExpression, RegularExpression, Expression } from '@cucumber/cucumber-expressions';
import type { BddExpression } from 'bdd-expressions' with { 'resolution-mode': 'import' };
import { PickleStepType } from '@cucumber/messages';
import { parameterTypeRegistry } from './parameterTypes';
import { PlaywrightLocation, TestTypeCommon } from '../playwright/types';
import { PomNode } from './decorators/pomGraph';
import { MatchedStepDefinition } from './matchedStepDefinition';
import { buildTagsExpression, extractTagsFromPath, TagsExpression } from './tags';
import { relativeToCwd } from '../utils/paths';
import { createBddExpression } from './bddExpression';
import { DataTable } from '../cucumber/DataTable';

export type GherkinStepKeyword = 'Unknown' | 'Given' | 'When' | 'Then';
export type StepPattern = string | RegExp;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFunction = (...args: any[]) => unknown;
export type ProvidedStepOptions = {
  tags?: string;
  arityCheck?: boolean;
  /** Maximum step duration in milliseconds, including step hooks. Defaults to 0 (no limit). */
  timeout?: number;
  /** Static Playwright test locks inherited by scenarios matching this definition. */
  lock?: string | string[];
  /** Use BDD Expressions syntax and infer named parameters on $step.params. */
  bddExpr?: boolean;
};

export type StepDefinitionOptions = {
  keyword: GherkinStepKeyword;
  pattern: StepPattern;
  fn: AnyFunction;
  // Preserve original step fn:
  // - get it's arity for arity check
  // - used to group decorator definitions for the same method (for arity check as well)
  originalFn: AnyFunction;
  location: PlaywrightLocation;
  customTest?: TestTypeCommon;
  pomNode?: PomNode; // for decorator steps
  worldFixture?: string; // for new cucumber-style steps
  providedOptions?: ProvidedStepOptions; // options passed as second argument
  defaultTags?: string; // default tags from createBdd() or createBddDecorators()
  defaultBddExpr?: boolean;
};

export type StepMatchInput = {
  text: string;
  keywordType?: PickleStepType;
  docString?: string;
  dataTable?: DataTable;
};

export function matchDefinitions(definitions: readonly StepDefinition[], step: StepMatchInput) {
  const matches: MatchedStepDefinition[] = [];
  for (const definition of definitions) {
    const match = definition.matchStep(step);
    if (match) matches.push(match);
  }
  return matches;
}

/** Internal Cucumber expression metadata; not part of its public API. */
type InternalExpressionMetadata = {
  treeRegexp?: { groupBuilder?: { children?: unknown } };
};

export class StepDefinition {
  #expression?: Expression | BddExpression;
  #parameterCount?: number;
  tagsExpression?: TagsExpression;

  constructor(private options: StepDefinitionOptions) {
    this.buildTagsExpression();
  }

  get keyword() {
    return this.options.keyword;
  }

  get pattern() {
    return this.options.pattern;
  }

  get fn() {
    return this.options.fn;
  }

  get arity() {
    return this.originalFn.length;
  }

  get originalFn() {
    return this.options.originalFn;
  }

  get uri() {
    return this.options.location.file;
  }

  get line() {
    return this.options.location.line;
  }

  get column() {
    return this.options.location.column;
  }

  get customTest() {
    return this.options.customTest;
  }

  get pomNode() {
    return this.options.pomNode;
  }

  get worldFixture() {
    return this.options.worldFixture;
  }

  get providedOptions() {
    return this.options.providedOptions;
  }

  usesBddExpression(): this is this & { expression: BddExpression; pattern: string } {
    return (
      typeof this.pattern === 'string' &&
      (this.options.providedOptions?.bddExpr ?? this.options.defaultBddExpr ?? false)
    );
  }

  get expression(): Expression | BddExpression {
    // create expression lazily b/c we need all parameter types to be loaded
    if (!this.#expression) {
      this.#expression =
        typeof this.pattern === 'string'
          ? this.usesBddExpression()
            ? createBddExpression(this.pattern)
            : new CucumberExpression(this.pattern, parameterTypeRegistry)
          : new RegularExpression(this.pattern, parameterTypeRegistry);
    }

    return this.#expression;
  }

  get parameterCount() {
    return (this.#parameterCount ??= this.getDefinitionParameterCount());
  }

  get hasBlockArguments() {
    if (!this.usesBddExpression()) return false;
    return this.expression.hasDocString || this.expression.hasDataTable;
  }

  get patternString() {
    return typeof this.pattern === 'string' ? this.pattern : this.pattern.source;
  }

  /**
   * Decorator steps have pom node.
   */
  isDecorator(): this is this & { pomNode: PomNode } {
    return Boolean(this.options.pomNode);
  }

  /**
   * New cucumber-style steps have worldFixture in step config.
   */
  isCucumberStyle(): this is this & { worldFixture: string } {
    return Boolean(this.options.worldFixture);
  }

  /**
   * Matches text and declared DocString and DataTable parameters.
   * Returns MatchedStepDefinition in case of success.
   */
  matchStep(step: StepMatchInput) {
    // Without DocString or DataTable parameters, matching only checks the text.
    const result =
      this.usesBddExpression() && this.hasBlockArguments
        ? this.expression.match(step.text, step)
        : this.expression.match(step.text);
    if (result) {
      return new MatchedStepDefinition(this, step.text, result);
    }
  }

  // eslint-disable-next-line visual/complexity
  matchesKeywordType(keywordType: PickleStepType | undefined) {
    if (!keywordType || keywordType === PickleStepType.UNKNOWN) return true;
    switch (this.keyword) {
      case 'Given':
        return keywordType === PickleStepType.CONTEXT;
      case 'When':
        return keywordType === PickleStepType.ACTION;
      case 'Then':
        return keywordType === PickleStepType.OUTCOME;
      default: // Unknown
        return true;
    }
  }

  private getDefinitionParameterCount(): number {
    if (this.usesBddExpression()) return this.expression.slots.length;

    // Count argument slots, not raw regexp captures: nested captures can produce
    // a single positional argument. These fields are internal to Cucumber Expressions.
    const expression = this.expression as unknown as InternalExpressionMetadata;
    const slots = expression.treeRegexp?.groupBuilder?.children;

    // If an engine changes its metadata, allow any arity rather than reject a
    // valid definition. Expression compilation errors still propagate normally.
    return Array.isArray(slots) ? slots.length : Infinity;
  }

  private buildTagsExpression() {
    const { defaultTags, providedOptions, location } = this.options;
    // Possibly, we should use relative to configDir
    const relFilePath = relativeToCwd(location.file);
    const tagsFromPath = extractTagsFromPath(relFilePath);
    this.tagsExpression = buildTagsExpression([
      ...tagsFromPath,
      defaultTags,
      this.options.pomNode?.fixtureTags,
      providedOptions?.tags,
    ]);
  }
}
