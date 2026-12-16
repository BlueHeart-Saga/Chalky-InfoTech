import React from 'react';
import { stripLinks } from './InlineLink';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSchemaProps {
  items: FAQItem[];
}

export default function FAQSchema({ items }: FAQSchemaProps) {
  if (!items || items.length === 0) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': items.map((item) => ({
      '@type': 'Question',
      'name': stripLinks(item.question),
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': stripLinks(item.answer).replace(/<\/?[^>]+(>|$)/g, ''), // Plain text: no [label](/path) links or HTML
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
