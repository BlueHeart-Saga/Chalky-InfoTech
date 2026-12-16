const MARKDOWN_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/**
 * Keeps only the first [label](/path) link per target across a section's strings, and drops links
 * to the current page. Dropped links render as their plain label, so the visible text is unchanged.
 */
export function dedupeLinks(texts: string[], currentPath?: string | null): string[] {
  const used = new Set<string>();
  if (currentPath) used.add(currentPath);
  return texts.map((text) =>
    text.replace(MARKDOWN_LINK, (match, label: string, href: string) => {
      if (used.has(href)) return label;
      used.add(href);
      return match;
    })
  );
}
