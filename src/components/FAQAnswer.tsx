import type { ReactNode } from 'react';

/**
 * Collapsible FAQ answer that always stays in the HTML, so search engines and AI crawlers can read
 * every answer, not only the open one. Closed answers collapse to zero height with CSS.
 */
export default function FAQAnswer({
  open,
  id,
  children,
}: {
  open: boolean;
  id?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      role="region"
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="overflow-hidden" inert={!open}>
        {children}
      </div>
    </div>
  );
}
