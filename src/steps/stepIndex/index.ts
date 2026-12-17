/** Index for fast step-definition matching by literal prefix and required words. */
import { matchDefinitions, StepDefinition, StepMatchInput } from '../stepDefinition';
import { MatchedStepDefinition } from '../matchedStepDefinition';
import { getRequiredLiterals } from './requiredLiterals';
import { getLiteralPrefix } from './literalPrefix';
import { PrefixTrie } from './prefixTrie';

type StepIndex = {
  definitions: StepDefinition[];
  length: number;
  positions: Map<StepDefinition, number>;
  prefixTrie: PrefixTrie<StepDefinition>;
  wordBuckets: Map<string, StepDefinition[]>;
  scanList: StepDefinition[];
};

let stepIndex: StepIndex | null = null;

export function matchWithStepIndex(
  definitions: StepDefinition[],
  step: StepMatchInput,
): MatchedStepDefinition[] {
  return matchDefinitions(candidatesFor(ensureIndex(definitions), step.text), step);
}

function candidatesFor(index: StepIndex, stepText: string): StepDefinition[] {
  const candidates = [...index.scanList, ...index.prefixTrie.collect(stepText)];
  for (const [word, bucket] of index.wordBuckets) {
    if (stepText.includes(word)) candidates.push(...bucket);
  }
  // Keep the registration order, so results match the scan without the index.
  return candidates.sort((a, b) => (index.positions.get(a) ?? 0) - (index.positions.get(b) ?? 0));
}

function ensureIndex(definitions: StepDefinition[]) {
  if (stepIndex?.definitions === definitions && stepIndex.length === definitions.length) {
    return stepIndex;
  }
  // Save the index only when every expression compiles. One bad pattern must not hide later steps.
  const nextIndex = buildIndex(definitions);
  stepIndex = nextIndex;
  return nextIndex;
}

function buildIndex(definitions: StepDefinition[]): StepIndex {
  const index: StepIndex = {
    definitions,
    length: definitions.length,
    positions: new Map(definitions.map((definition, position) => [definition, position])),
    prefixTrie: new PrefixTrie(),
    wordBuckets: new Map(),
    scanList: [],
  };
  definitions.forEach((definition) => addToIndex(index, definition));
  return index;
}

function addToIndex(index: StepIndex, definition: StepDefinition) {
  // A literal prefix narrows candidates the most: only definitions on the step text's path are tried.
  const prefix = getLiteralPrefix(definition);
  if (prefix) {
    index.prefixTrie.insert(prefix, definition);
    return;
  }
  const word = pickLongest(getRequiredLiterals(definition));
  if (!word) {
    index.scanList.push(definition);
    return;
  }
  const bucket = index.wordBuckets.get(word);
  if (bucket) bucket.push(definition);
  else index.wordBuckets.set(word, [definition]);
}

// Shorter words are shared by too many definitions to shrink the candidate set.
const MIN_INDEX_WORD_LENGTH = 8;
// Letters and combining marks from any script, so words such as "configurações" or "उपयोगकर्ताओं" are not split.
const LONG_WORD = new RegExp(`\\p{L}[\\p{L}\\p{M}\\p{N}]{${MIN_INDEX_WORD_LENGTH - 1},}`, 'gu');

function pickLongest(literals: string[]): string | null {
  return longestWord(literals.flatMap(longWords));
}

function longWords(text: string): string[] {
  return text.match(LONG_WORD) ?? [];
}

function longestWord(words: string[]): string | null {
  let best = '';
  for (const word of words) {
    if (word.length > best.length) best = word;
  }
  return best || null;
}
