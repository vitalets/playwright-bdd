/** Character trie that finds the values whose prefix starts a given text. */
type TrieNode<T> = { children?: Map<string, TrieNode<T>>; values: T[] };

export class PrefixTrie<T> {
  private root: TrieNode<T> = { values: [] };

  insert(prefix: string, value: T) {
    let node = this.root;
    for (const char of prefix) {
      node.children ??= new Map();
      node = getOrCreateChild(node.children, char);
    }
    node.values.push(value);
  }

  /** Values whose prefix is a prefix of the text. */
  collect(text: string): T[] {
    const values: T[] = [];
    let node: TrieNode<T> | undefined = this.root;
    for (const char of text) {
      node = node.children?.get(char);
      if (!node) break;
      values.push(...node.values);
    }
    return values;
  }
}

function getOrCreateChild<T>(children: Map<string, TrieNode<T>>, char: string) {
  let child = children.get(char);
  if (!child) {
    child = { values: [] };
    children.set(char, child);
  }
  return child;
}
