import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Internal inline links inside body copy, FAQ answers and descriptions.
 * Styling lives in globals.css (.inline-link): brand magenta/rose text, underline on hover.
 * Use tone="light" on dark backgrounds (plum or near-black sections).
 */
export function InlineLink({
  href,
  children,
  tone = 'default',
}: {
  href: string;
  children: ReactNode;
  tone?: 'default' | 'light';
}) {
  return (
    <Link href={href} className={tone === 'light' ? 'inline-link inline-link-light' : 'inline-link'}>
      {children}
    </Link>
  );
}

const MARKDOWN_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/**
 * Renders a plain string that may contain internal links written as [label](/path).
 * Lets data files (FAQ answers, descriptions) carry links while staying plain strings.
 */
export function RichText({ text, tone = 'default' }: { text: string; tone?: 'default' | 'light' }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(MARKDOWN_LINK)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(text.slice(last, index));
    parts.push(
      <InlineLink key={index} href={match[2]} tone={tone}>
        {match[1]}
      </InlineLink>
    );
    last = index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Plain-text version of a RichText string, for structured data (JSON-LD) and search. */
export function stripLinks(text: string): string {
  return text.replace(MARKDOWN_LINK, '$1');
}
