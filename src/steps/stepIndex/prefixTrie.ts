type Entry = { position: number; word: string | null };
type TrieNode = { children?: Map<string, TrieNode>; entries?: Entry[] };

export class PrefixTrie {
  private root: TrieNode = {};

  insert(prefix: string, position: number, word: string | null) {
    let node = this.root;
    // A parameter can split a surrogate pair. Traverse UTF-16 units in both directions.
    for (let i = 0; i < prefix.length; i++) {
      const char = prefix.charAt(i);
      node.children ??= new Map();
      let child = node.children.get(char);
      if (!child) {
        child = {};
        node.children.set(char, child);
      }
      node = child;
    }
    node.entries ??= [];
    node.entries.push({ position, word });
  }

  collect(text: string, positions: number[]) {
    let node: TrieNode | undefined = this.root;
    for (let i = 0; i < text.length; i++) {
      node = node.children?.get(text.charAt(i));
      if (!node) break;
      if (node.entries) collectEntries(node.entries, text, positions);
    }
  }
}

function collectEntries(entries: Entry[], text: string, positions: number[]) {
  for (const { position, word } of entries) {
    if (!word || text.includes(word)) positions.push(position);
  }
}
