'use client';

import { createElement, Fragment, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Target, ShieldCheck, Zap, ArrowRight,
  CheckCircle2, BarChart3, TrendingUp
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import techAlignImg from '@/assets/Services-details-page/1.png';
import stratPartImg from '@/assets/Services-details-page/2.png';
import qaImg from '@/assets/Services-details-page/3.png';

interface Props {
  overview: {
    advantageHeadingLabel: string;
advantageTitle: string;
advantageDescription: string;
    headingLabel: string;
    title: string;
    description: string;
    trustStats: {
      value: string;
      label: string;
    }[];
    featureCards: {
      title: string;
      headline: string;
      description: string;
      
      tag: string;
    }[];
    differentiators: string[];
    whyChooseTitle: string;
    whyChooseDescription: string;
    partnershipDescription: string;
   
    outcomesTitle: string;
    outcomesDescription: string;
    bottomAdvantageTitle: string;
bottomAdvantageDescription: string;
bottomOutcomesTitle: string;
bottomOutcomesDescription: string;
  };
  serviceLabel?: string;
  serviceSlug?: string;
}

interface InlineLink {
  text: string;
  href: string;
  contextBefore?: string;
}

/**
 * HTML/text fields from servicesData that get inline links by phrase matching.
 * The first four render in this component; the rest render in the other service-detail sections
 * (WhyChooseService, IndustrySupport, ServiceProcess) through LinkedHtml + getServiceFieldLinks.
 */
export type LinkedHtmlField =
  | 'whyChooseDescription'
  | 'partnershipDescription'
  | 'bottomAdvantageDescription'
  | 'bottomOutcomesDescription'
  | 'advantageDescription'
  | 'partnerDescription'
  | 'supportDescription'
  | 'supportClientDescription'
  | 'processDescription';

interface ServiceInlineLinks {
  intro?: InlineLink[];
  bullets?: InlineLink[];
  differentiators?: InlineLink[];
  fields?: Partial<Record<LinkedHtmlField, InlineLink[]>>;
}

// Same look as <InlineLink> (src/components/InlineLink.tsx): styling lives in globals.css.
const INLINE_LINK_CLASS = 'inline-link';

/** Links for copy that is identical on several service pages; only phrases present in the text are linked. */
const DEFAULT_FIELD_LINKS: Partial<Record<LinkedHtmlField, InlineLink[]>> = {
  supportClientDescription: [
    { text: 'financial', href: '/industries/banking-finance' },
    { text: 'technology sectors', href: '/industries/it-technology' },
  ],
  processDescription: [
    { text: 'streamlined methodology', href: '/about' },
  ],
  partnerDescription: [
    { text: 'high-impact hiring strategies', href: '/insights/case-studies' },
    { text: 'high-impact recruitment strategies', href: '/insights/case-studies' },
    { text: 'enterprises worldwide', href: '/industries' },
    { text: 'technical and professional domains', href: '/industries' },
  ],
};

const SERVICE_INLINE_LINKS: Record<string, ServiceInlineLinks> = {
  'it-recruitment-services': {
    intro: [
      { text: 'verified, skilled IT professionals', href: '/capabilities' },
    ],
    differentiators: [
      { text: 'UK & India registered', href: '/about' },
    ],
    bullets: [
      { text: 'tech stack', href: '/capabilities/software-engineering' },
    ],
    fields: {
      partnershipDescription: [
        { text: '12+ industries', href: '/industries' },
      ],
      advantageDescription: [
        { text: 'specialized workforce solutions', href: '/services' },
        { text: 'top-tier talent', href: '/capabilities' },
      ],
      supportDescription: [
        { text: 'seamless workforce management', href: '/services/managed-recruitment-services' },
        { text: 'across international borders', href: '/services/remote-hiring-services' },
        { text: 'right technology talent', href: '/capabilities' },
      ],
      bottomAdvantageDescription: [
        { text: 'SaaS startups', href: '/industries/it-technology' },
      ],
      bottomOutcomesDescription: [
        { text: 'full recruitment services', href: '/services' },
        { text: 'Executive Search', href: '/services/executive-recruitment-services' },
        { text: 'Contract', href: '/services/contract-recruitment-services' },
        { text: 'Permanent Recruitment', href: '/services/permanent-recruitment-services' },
        { text: 'Remote Recruitment', href: '/services/remote-hiring-services' },
        { text: 'Managed Workforce Solutions', href: '/services/managed-recruitment-services' },
      ],
    },
  },
  'executive-recruitment-services': {
    bullets: [
      { text: 'Strict confidentiality protocols', href: '/privacy-policy' },
      { text: 'Data-driven evaluation', href: '/insights' },
    ],
    differentiators: [
      { text: 'UK & India registered', href: '/about' },
    ],
    fields: {
      whyChooseDescription: [
        { text: 'deep industry knowledge', href: '/industries' },
      ],
      advantageDescription: [
        { text: 'tailored workforce solutions', href: '/services' },
        { text: 'exceptional talent', href: '/capabilities' },
      ],
      supportDescription: [
        { text: 'seamless workforce solutions', href: '/services/managed-recruitment-services' },
        { text: 'across international borders', href: '/services/remote-hiring-services' },
      ],
      bottomOutcomesDescription: [
        { text: 'recruitment services', href: '/services', contextBefore: 'end-to-end' },
        { text: 'IT Recruitment Services', href: '/services/it-recruitment-services' },
        { text: 'Contract', href: '/services/contract-recruitment-services' },
        { text: 'Permanent Hiring', href: '/services/permanent-recruitment-services' },
        { text: 'Remote Hiring', href: '/services/remote-hiring-services' },
        { text: 'Managed Workforce Solutions', href: '/services/managed-recruitment-services' },
        { text: 'leadership teams', href: '/capabilities/product-technology-leadership' },
      ],
      bottomAdvantageDescription: [
        { text: 'partner with Chalky Infotech', href: '/about' },
      ],
    },
  },
  'contract-recruitment-services': {
    bullets: [
      { text: 'on-site', href: '/services/onsite-recruitment-services' },
      { text: 'remotely', href: '/services/remote-hiring-services' },
    ],
    differentiators: [
      { text: 'UK & India registered', href: '/about' },
    ],
    fields: {
      whyChooseDescription: [
        { text: 'deep industry knowledge', href: '/industries' },
      ],
      advantageDescription: [
        { text: 'tailored recruitment solutions', href: '/services' },
        { text: 'right talent', href: '/capabilities' },
      ],
      supportDescription: [
        { text: 'seamless workforce management', href: '/services/managed-recruitment-services' },
        { text: 'across international borders', href: '/services/remote-hiring-services' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'SaaS startups', href: '/industries/it-technology' },
      ],
      bottomOutcomesDescription: [
        { text: 'full recruitment services', href: '/services' },
        { text: 'IT Recruitment Services', href: '/services/it-recruitment-services' },
        { text: 'Executive Search', href: '/services/executive-recruitment-services' },
        { text: 'Permanent Hiring', href: '/services/permanent-recruitment-services' },
        { text: 'Remote Hiring', href: '/services/remote-hiring-services' },
        { text: 'Managed Workforce Solutions', href: '/services/managed-recruitment-services' },
      ],
    },
  },
  'permanent-recruitment-services': {
    intro: [
      { text: 'data-led talent mapping', href: '/insights' },
    ],
    bullets: [
      { text: 'technical, cultural, and motivational assessment', href: '/capabilities' },
    ],
    differentiators: [
      { text: 'Registered across the UK and India', href: '/about' },
    ],
    fields: {
      partnershipDescription: [
        { text: '12+ industries', href: '/industries' },
      ],
      supportDescription: [
        { text: 'seamless workforce management', href: '/services/managed-recruitment-services' },
        { text: 'across international borders', href: '/services/remote-hiring-services' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'SaaS startups', href: '/industries/it-technology' },
      ],
      bottomOutcomesDescription: [
        { text: 'full recruitment services', href: '/services' },
        { text: 'IT Recruitment Services', href: '/services/it-recruitment-services' },
        { text: 'executive search', href: '/services/executive-recruitment-services' },
        { text: 'contract', href: '/services/contract-recruitment-services' },
        { text: 'remote hiring', href: '/services/remote-hiring-services' },
        { text: 'managed workforce solutions', href: '/services/managed-recruitment-services' },
      ],
    },
  },
  'temporary-recruitment-services': {
    intro: [
      { text: 'qualified professionals', href: '/industries' },
    ],
    bullets: [
      { text: 'Manage contracts', href: '/services/contract-recruitment-services' },
    ],
    fields: {
      whyChooseDescription: [
        { text: 'UK recruitment market', href: '/insights' },
      ],
      partnershipDescription: [
        { text: 'placement coordination', href: '/services/managed-recruitment-services' },
      ],
      advantageDescription: [
        { text: 'flexible workforce solutions', href: '/services' },
        { text: 'exceptional talent', href: '/capabilities' },
      ],
      supportDescription: [
        { text: 'skilled talent', href: '/capabilities' },
        { text: 'changing workforce needs', href: '/services/managed-recruitment-services' },
      ],
      processDescription: [
        { text: 'simple recruitment process', href: '/about' },
        { text: 'clear communication', href: '/contact' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'SaaS startups', href: '/industries/it-technology' },
      ],
      bottomOutcomesDescription: [
        { text: 'IT recruitment', href: '/services/it-recruitment-services' },
        { text: 'executive search', href: '/services/executive-recruitment-services' },
        { text: 'contract', href: '/services/contract-recruitment-services' },
        { text: 'permanent recruitment', href: '/services/permanent-recruitment-services' },
        { text: 'remote recruitment', href: '/services/remote-hiring-services' },
        { text: 'managed workforce solutions', href: '/services/managed-recruitment-services' },
      ],
    },
  },
  'onsite-recruitment-services': {
    intro: [
      { text: 'onsite recruitment services', href: '/services' },
    ],
    bullets: [
      { text: 'company culture and values', href: '/about' },
    ],
    differentiators: [
      { text: 'Clear recruitment processes that follow UK regulations', href: '/right-to-work' },
    ],
    fields: {
      whyChooseDescription: [
        { text: 'industry knowledge', href: '/industries' },
      ],
      advantageDescription: [
        { text: 'deeper cultural fit', href: '/about' },
        { text: 'workforce strategy', href: '/services' },
      ],
      supportDescription: [
        { text: 'skilled teams', href: '/capabilities' },
      ],
      partnershipDescription: [
        { text: 'senior-level appointments', href: '/services/executive-recruitment-services' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'dedicated recruitment support', href: '/services/managed-recruitment-services' },
        { text: 'industry knowledge', href: '/industries' },
        { text: 'short-term projects', href: '/services/temporary-recruitment-services' },
        { text: 'long-term hiring needs', href: '/services/permanent-recruitment-services' },
      ],
    },
  },
  'managed-recruitment-services': {
    intro: [
      { text: 'contingent workforce', href: '/services/contract-recruitment-services' },
    ],
    bullets: [
      { text: 'VMS integration', href: '/capabilities/enterprise-technology' },
      { text: 'Right-to-Work verification', href: '/right-to-work' },
    ],
    differentiators: [
      { text: 'UK and India operations', href: '/about' },
    ],
    fields: {
      whyChooseDescription: [
        { text: 'multiple industries', href: '/industries' },
      ],
      advantageDescription: [
        { text: 'specialised workforce solutions', href: '/services' },
        { text: 'top-tier talent', href: '/capabilities' },
      ],
      partnerDescription: [
        { text: 'talent intelligence', href: '/insights' },
      ],
      supportDescription: [
        { text: 'across international borders', href: '/services/remote-hiring-services' },
        { text: 'local market knowledge', href: '/insights' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'SaaS companies', href: '/industries/it-technology' },
      ],
      bottomOutcomesDescription: [
        { text: 'IT Recruitment Services', href: '/services/it-recruitment-services' },
        { text: 'executive search', href: '/services/executive-recruitment-services' },
        { text: 'contract', href: '/services/contract-recruitment-services' },
        { text: 'permanent recruitment', href: '/services/permanent-recruitment-services' },
        { text: 'remote hiring', href: '/services/remote-hiring-services' },
        { text: 'recruitment process outsourcing', href: '/services/onsite-recruitment-services' },
      ],
    },
  },
  'remote-hiring-services': {
    intro: [
      { text: 'Remote hiring', href: '/services' },
      { text: 'specialised professionals', href: '/industries' },
    ],
    bullets: [
      { text: 'project requirements', href: '/services/contract-recruitment-services' },
    ],
    differentiators: [
      { text: 'Technical and communication evaluation', href: '/capabilities' },
    ],
    fields: {
      advantageDescription: [
        { text: 'distributed teams', href: '/services/managed-recruitment-services' },
        { text: 'technical capability', href: '/capabilities' },
      ],
      supportDescription: [
        { text: 'seamless workforce management', href: '/services/managed-recruitment-services' },
      ],
      bottomAdvantageDescription: [
        { text: 'Chalky Infotech', href: '/about' },
        { text: 'global talent sourcing', href: '/industries' },
        { text: 'remote-first startups', href: '/industries/it-technology' },
        { text: 'technology expertise', href: '/capabilities/software-engineering' },
      ],
      bottomOutcomesDescription: [
        { text: 'high-performing distributed teams', href: '/services/managed-recruitment-services' },
      ],
    },
  },
};

type HtmlProps = Record<string, string | boolean | CSSProperties>;

interface HtmlElementNode {
  tag: string;
  props: HtmlProps;
  children: ReactNode[];
}

function parseInlineStyle(value: string): CSSProperties {
  const style: CSSProperties = {};
  value.split(';').forEach((declaration) => {
    const separator = declaration.indexOf(':');
    if (separator < 0) return;

    const property = declaration
      .slice(0, separator)
      .trim()
      .replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
    const styleValue = declaration.slice(separator + 1).trim();
    if (property && styleValue) Object.assign(style, { [property]: styleValue });
  });
  return style;
}

function parseHtmlAttributes(source: string): HtmlProps {
  const props: HtmlProps = {};
  const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attributePattern.exec(source)) !== null) {
    const attribute = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4];
    const property = attribute === 'class'
      ? 'className'
      : attribute === 'for'
        ? 'htmlFor'
        : attribute;
    props[property] = attribute === 'style' && value !== undefined
      ? parseInlineStyle(value)
      : value ?? true;
  }

  return props;
}

function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, name: string) => {
    if (name[0] === '#') {
      const codePoint = name[1].toLowerCase() === 'x'
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10);
      return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    }

    const entities: Record<string, string> = {
      amp: '&',
      lt: '<',
      gt: '>',
      quot: '"',
      apos: "'",
      nbsp: '\u00a0',
    };
    return entities[name.toLowerCase()] ?? entity;
  });
}

/**
 * Inline links for one field of one service page: the page's own links plus the shared defaults,
 * never linking a service page to itself.
 */
export function getServiceFieldLinks(serviceSlug: string | undefined, field: LinkedHtmlField): InlineLink[] {
  const ownHref = `/services/${serviceSlug}`;
  return [
    ...(SERVICE_INLINE_LINKS[serviceSlug || '']?.fields?.[field] ?? []),
    ...(DEFAULT_FIELD_LINKS[field] ?? []),
  ].filter((link) => link.href !== ownHref);
}

export function renderTextWithLinks(
  text: string,
  links: InlineLink[],
  precedingText = '',
  usedLinks = new Set<string>(),
): ReactNode {
  if (links.length === 0) return text;

  const nodes: ReactNode[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let nextLink: InlineLink | undefined;
    let nextIndex = -1;

    for (const link of links) {
      if (usedLinks.has(link.text)) continue;

      let index = text.indexOf(link.text, cursor);
      while (
        index >= 0 &&
        link.contextBefore &&
        !`${precedingText}${text.slice(0, index)}`.includes(link.contextBefore)
      ) {
        index = text.indexOf(link.text, index + link.text.length);
      }

      if (index >= 0 && (nextIndex < 0 || index < nextIndex)) {
        nextLink = link;
        nextIndex = index;
      }
    }

    if (!nextLink) break;
    if (nextIndex > cursor) {
      nodes.push(createElement(Fragment, { key: `text-${nodes.length}` }, text.slice(cursor, nextIndex)));
    }
    nodes.push(
      createElement(
        Link,
        {
          key: `link-${nodes.length}`,
          href: nextLink.href,
          className: INLINE_LINK_CLASS,
        },
        nextLink.text,
      ),
    );
    usedLinks.add(nextLink.text);
    cursor = nextIndex + nextLink.text.length;
  }

  if (cursor < text.length) {
    nodes.push(createElement(Fragment, { key: `text-${nodes.length}` }, text.slice(cursor)));
  }

  return nodes.length > 0 ? nodes : text;
}

function renderHtmlWithLinks(html: string, links: InlineLink[]): ReactNode {
  const root: HtmlElementNode = { tag: '', props: {}, children: [] };
  const stack = [root];
  const usedLinks = new Set<string>();
  const voidElements = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  let precedingText = '';
  let elementKey = 0;
  const tokens = html.match(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g) ?? [];

  const appendText = (rawText: string) => {
    const text = decodeHtmlEntities(rawText);
    stack[stack.length - 1].children.push(renderTextWithLinks(text, links, precedingText, usedLinks));
    precedingText += text;
  };

  const closeElement = () => {
    const element = stack.pop();
    if (!element || element === root) return;
    stack[stack.length - 1].children.push(
      createElement(element.tag, { ...element.props, key: `html-${elementKey++}` }, ...element.children),
    );
  };

  for (const token of tokens) {
    if (token.startsWith('<!--')) continue;

    const closingTag = token.match(/^<\/\s*([a-zA-Z][\w:-]*)\s*>$/);
    if (closingTag) {
      let matchingIndex = stack.length - 1;
      while (matchingIndex > 0 && stack[matchingIndex].tag !== closingTag[1].toLowerCase()) {
        matchingIndex -= 1;
      }
      while (stack.length > matchingIndex && stack.length > 1) closeElement();
      continue;
    }

    const openingTag = token.match(/^<\s*([a-zA-Z][\w:-]*)([\s\S]*?)\/?\s*>$/);
    if (!openingTag) {
      appendText(token);
      continue;
    }

    const tag = openingTag[1].toLowerCase();
    const props = parseHtmlAttributes(openingTag[2]);
    const isSelfClosing = /\/\s*>$/.test(token) || voidElements.has(tag);
    if (isSelfClosing) {
      stack[stack.length - 1].children.push(
        createElement(tag, { ...props, key: `html-${elementKey++}` }),
      );
    } else {
      stack.push({ tag, props, children: [] });
    }
  }

  while (stack.length > 1) closeElement();
  return root.children;
}

export function LinkedHtml({
  className,
  html,
  links = [],
  as: Tag = 'div',
}: {
  className: string;
  html: string;
  links?: InlineLink[];
  as?: 'div' | 'p';
}) {
  return links.length > 0 ? (
    <Tag className={className}>{renderHtmlWithLinks(html, links)}</Tag>
  ) : (
    <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

/* Split "Intro para\n\n• A: desc\n• B: desc" into parts */
function parseDesc(desc: string) {
  const [introPart = '', ...rest] = desc.split('\n\n');
  const bullets = rest
    .join('\n')
    .split('\n')
    .map(l => l.replace(/^[•\-]\s*/, '').trim())
    .filter(Boolean);
  return { intro: introPart, bullets };
}


const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay },
});
function highlightServiceName(text: string, serviceName: string) {
  if (!serviceName) return text;

  const index = text.toLowerCase().indexOf(serviceName.toLowerCase());

  if (index === -1) return text;

  const before = text.slice(0, index);
  const match = text.slice(index, index + serviceName.length);
  const after = text.slice(index + serviceName.length);

  return (
    <>
      {before}
      <span className="text-[#7A1F5C]">{match}</span>
      {after}
    </>
  );
}

export default function ServiceOverview({
  overview,
  serviceLabel,
  serviceSlug,
}: Props) {
  const svc = serviceLabel || 'Service';
  const serviceInlineLinks = SERVICE_INLINE_LINKS[serviceSlug || ''];
  const introLinks = serviceInlineLinks?.intro ?? [];
  const htmlLinks = serviceInlineLinks?.fields ?? {};
  const bulletLinks = serviceInlineLinks?.bullets ?? [];
  const differentiatorLinks = serviceInlineLinks?.differentiators ?? [];

  const {
    headingLabel,
    title,
    description,
    trustStats,
    featureCards,
    differentiators,
    whyChooseTitle,
    whyChooseDescription,
    partnershipDescription,
    advantageHeadingLabel,
    advantageTitle,
    advantageDescription,
    outcomesTitle,
    outcomesDescription,
      bottomAdvantageTitle,
  bottomAdvantageDescription,
  bottomOutcomesTitle,
  bottomOutcomesDescription,
    
  } = overview;

  const { intro, bullets } = parseDesc(description);

  const cardIcons = [Zap, Target, ShieldCheck];
  const cardHrefs = ['/about#philosophy', '/services#success', '/verification'];

  return (
    <article className="bg-white overflow-hidden">
      <section className="py-24" aria-labelledby="overview-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Balanced two-column prose ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start mb-20">

            {/* LEFT — heading + service-specific content */}
            <motion.div {...fadeUp(0)} className="flex flex-col gap-6">
              <span className="inline-block w-fit px-4 py-1.5 rounded-full bg-[#7A1F5C]/10 text-[#7A1F5C] text-xs font-bold uppercase tracking-widest">
                {svc} Overview
              </span>

              {/* SEO heading: includes service name */}
              <h2
                id="overview-heading"
                className="text-2xl md:text-[2.15rem] font-bold text-[#1A1A1A] leading-snug tracking-tight"
              >
                <span className="text-[#7A1F5C]">{headingLabel}:</span>{' '}
                {title}
              </h2>

              {/* Intro paragraph */}
              <p className="text-[#4A4A4A] text-base leading-relaxed border-l-4 border-[#7A1F5C] pl-5">
                {renderTextWithLinks(intro, introLinks)}
              </p>

              {/* Parsed bullet pillars */}
              {bullets.length > 0 && (
                <ul className="flex flex-col gap-4 mt-6" role="list">
                  {bullets.map((b, i) => {
                    const colonIdx = b.indexOf(':');
                    const label = colonIdx > -1 ? b.slice(0, colonIdx) : b;
                    const body  = colonIdx > -1 ? b.slice(colonIdx + 1).trim() : '';
                    return (
                      <li key={i} className="flex items-start gap-3">
                        <span className="mt-1 w-5 h-5 rounded-full bg-[#7A1F5C]/10 flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 size={12} className="text-[#7A1F5C]" />
                        </span>
                        <span className="text-sm text-[#3A3A3A] leading-relaxed">
                          <strong className="font-semibold text-[#1A1A1A]">{label}</strong>
                          {body ? <>: {renderTextWithLinks(body, bulletLinks)}</> : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </motion.div>

            {/* RIGHT — company philosophy + differentiators */}
            <motion.div {...fadeUp(0.1)} className="flex flex-col gap-6">
             {/* SEO sub-heading: includes service name */}
<h3
  className="text-xl md:text-2xl font-bold text-[#1A1A1A] leading-snug"
  dangerouslySetInnerHTML={{ __html: whyChooseTitle }}
/>
<LinkedHtml
  className="text-[#4A4A4A] text-sm leading-relaxed"
  html={whyChooseDescription}
  links={htmlLinks.whyChooseDescription}
/>

              <LinkedHtml
  className="text-[#4A4A4A] text-sm leading-relaxed"
  html={partnershipDescription}
  links={htmlLinks.partnershipDescription}
/>

              {/* Differentiators */}
              <div className="rounded-2xl bg-[#F9F5F0] border border-[#EFE7DD] p-6">
                <p className="text-xs font-bold text-[#7A1F5C] uppercase tracking-widest mb-4">
                  What sets our {svc} services apart
                </p>
                <ul className="flex flex-col gap-3" role="list">
                  {differentiators.map((d, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#3A3A3A]">
                      <CheckCircle2 size={14} className="text-[#7A1F5C] mt-0.5 flex-shrink-0" />
                      <span>{renderTextWithLinks(d, differentiatorLinks)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>

          {/* ── Trust Stats ── */}
          <motion.div
            {...fadeUp(0.15)}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-24 p-8 rounded-3xl bg-gradient-to-br from-[#F9F5F0] to-[#F5EEE8] border border-[#EFE7DD]"
          >
            {trustStats.map((s, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-2">
                <span className="text-3xl font-bold text-[#7A1F5C] tracking-tight">{s.value}</span>
                <span className="text-xs text-[#6A6A6A] font-medium uppercase tracking-wide leading-snug">{s.label}</span>
              </div>
            ))}
          </motion.div>

          {/* ── Feature Cards ── */}
          <h3 className="text-xl font-bold text-[#1A1A1A] mb-8 sr-only">
            Our {svc} Methodology
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" role="list">
           {featureCards.map((card, i) => {
  const Icon = cardIcons[i % cardIcons.length];

  return (
    <motion.div
      key={i}
      {...fadeUp(0.1 + i * 0.08)}
      role="listitem"
    >
                <Link href={cardHrefs[i % cardHrefs.length]} className="block h-[420px]">
                  <div className="group relative overflow-hidden rounded-3xl bg-[#F5F0E8] h-full cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-500">
                    <div className="absolute top-0 left-0 w-full h-[60%] overflow-hidden">
                      <Image
  src={
    i === 0
      ? techAlignImg
      : i === 1
      ? stratPartImg
      : qaImg
  }
  alt={`${card.headline} — Chalky Infotech ${svc}`}
  fill
  unoptimized
  className="object-cover transition-transform duration-700 group-hover:scale-110"
  sizes="(max-width: 768px) 100vw, 33vw"
/>
                      <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-[#7A1F5C] text-[10px] font-bold uppercase tracking-widest rounded-full">
                        {card.tag}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-[40%] bg-[#F5F0E8] group-hover:bg-white p-7 flex flex-col transition-all duration-500 ease-in-out group-hover:h-full z-10 border-t border-[#EFE7DD]">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:bg-[#7A1F5C] transition-all">
                          <Icon
  size={18}
  className="text-[#7A1F5C] group-hover:text-white transition-colors"
/>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#9A9A9A] uppercase tracking-widest font-bold">{card.title}</p>
                          <h4 className="text-base font-bold text-[#1A1A1A] group-hover:text-[#7A1F5C] transition-colors leading-tight">
                            {card.headline}
                          </h4>
                        </div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 flex-grow flex flex-col pt-1">
                        <p className="text-[#4A4A4A] text-sm leading-relaxed mb-5">{card.description}</p>
                        <div className="inline-flex items-center gap-2 text-[#7A1F5C] font-extrabold text-xs uppercase tracking-widest mt-auto border-b-2 border-[#7A1F5C]/20 pb-1 w-fit group-hover:border-[#7A1F5C] transition-all">
                          Explore Methodology <ArrowRight size={13} />
                        </div>
                      </div>
                      <span className="absolute bottom-6 left-7 text-[#8A8A8A] text-[10px] uppercase tracking-widest group-hover:opacity-0 transition-opacity duration-300 font-extrabold">
                        Our Standard
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
           )})}
          </div>

          {/* ── Bottom SEO editorial ── */}
         <motion.div
  {...fadeUp(0.2)}
  className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-[#EFE7DD] pt-16"
>
  <div>
    <h3 className="text-lg font-bold text-[#1A1A1A] mb-4 flex items-center gap-3">
      <TrendingUp size={18} className="text-[#7A1F5C]" />
      {bottomAdvantageTitle}
    </h3>

    <LinkedHtml
      className="text-[#555] text-sm leading-relaxed space-y-4"
      html={bottomAdvantageDescription}
      links={htmlLinks.bottomAdvantageDescription}
    />
  </div>

  <div>
    <h3 className="text-lg font-bold text-[#1A1A1A] mb-4 flex items-center gap-3">
      <BarChart3 size={18} className="text-[#7A1F5C]" />
      {bottomOutcomesTitle}
    </h3>

    <LinkedHtml
      className="text-[#555] text-sm leading-relaxed space-y-4"
      html={bottomOutcomesDescription}
      links={htmlLinks.bottomOutcomesDescription}
    />
  </div>
</motion.div>
        </div>
      </section>
    </article>
  );
}
