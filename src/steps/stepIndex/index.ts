/** Index for fast step-definition matching by literal prefix and required words. */
import { matchDefinitions, StepDefinition, StepMatchInput } from '../stepDefinition';
import { MatchedStepDefinition } from '../matchedStepDefinition';
import { getLiteralPrefix, getRequiredLiterals } from './requiredLiterals';
import { PrefixTrie } from './prefixTrie';

type StepIndex = {
  definitions: StepDefinition[];
  length: number;
  exact: Map<string, number[]>;
  prefixTrie: PrefixTrie;
  wordBuckets: Map<string, number[]>;
  scanList: number[];
};

let stepIndex: StepIndex | null = null;

export function matchWithStepIndex(
  definitions: StepDefinition[],
  step: StepMatchInput,
): MatchedStepDefinition[] {
  return matchDefinitions(candidatesFor(ensureIndex(definitions), step.text), step);
}

function candidatesFor(index: StepIndex, stepText: string): StepDefinition[] {
  const candidates = index.scanList.concat(index.exact.get(stepText) ?? []);
  index.prefixTrie.collect(stepText, candidates);
  for (const [word, bucket] of index.wordBuckets) {
    if (!stepText.includes(word)) continue;
    for (const position of bucket) candidates.push(position);
  }
  // Keep the registration order, so results match the scan without the index.
  return candidates.sort((a, b) => a - b).map((position) => index.definitions[position]);
}

function ensureIndex(definitions: StepDefinition[]) {
  if (stepIndex?.definitions === definitions && stepIndex.length === definitions.length) {
    return stepIndex;
  }
  // Save the index only when every expression compiles. One bad pattern must not hide later steps.
  stepIndex = buildIndex(definitions);
  return stepIndex;
}

function buildIndex(definitions: StepDefinition[]): StepIndex {
  const index: StepIndex = {
    definitions,
    length: definitions.length,
    exact: new Map(),
    prefixTrie: new PrefixTrie(),
    wordBuckets: new Map(),
    scanList: [],
  };
  definitions.forEach((definition, position) => addToIndex(index, definition, position));
  return index;
}

function addToIndex(index: StepIndex, definition: StepDefinition, position: number) {
  const { prefix, exact } = getLiteralPrefix(definition);
  if (exact) return addToBucket(index.exact, prefix, position);
  const word = pickLongest(getRequiredLiterals(definition), prefix);
  if (prefix) return index.prefixTrie.insert(prefix, position, word);
  if (word) return addToBucket(index.wordBuckets, word, position);
  index.scanList.push(position);
}

function addToBucket(buckets: Map<string, number[]>, key: string, position: number) {
  const bucket = buckets.get(key);
  if (bucket) bucket.push(position);
  else buckets.set(key, [position]);
}

// Shorter words are shared by too many definitions to shrink the candidate set.
const MIN_INDEX_WORD_LENGTH = 8;
// Letters and combining marks from any script, so words such as "configurações" or "उपयोगकर्ताओं" are not split.
const LONG_WORD = new RegExp(`\\p{L}[\\p{L}\\p{M}\\p{N}]{${MIN_INDEX_WORD_LENGTH - 1},}`, 'gu');

function pickLongest(literals: string[], prefix: string): string | null {
  // Words already guaranteed by the prefix cannot distinguish definitions sharing it.
  let best = '';
  const words = literals.flatMap((literal) => literal.match(LONG_WORD) ?? []);
  for (const word of words) {
    if (word.length > best.length && !prefix.includes(word)) best = word;
  }
  return best || null;
}
