/** Extract the literal text a matching step must start with. */
import { CucumberExpression, NodeType } from '@cucumber/cucumber-expressions';
import type { StepDefinition } from '../stepDefinition';

export function getLiteralPrefix(definition: StepDefinition): string {
  // BDD Expressions and RegExp patterns use the word index: their leading text can be optional or flexible.
  if (typeof definition.pattern !== 'string' || definition.usesBddExpression()) return '';
  return leadingText((definition.expression as CucumberExpression).ast.nodes ?? []);
}

function leadingText(nodes: readonly { type: NodeType; text(): string }[]) {
  const end = nodes.findIndex((node) => node.type !== NodeType.text);
  const textNodes = end === -1 ? nodes : nodes.slice(0, end);
  return textNodes.map((node) => node.text()).join('');
}
