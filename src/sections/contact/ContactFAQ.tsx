'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { InlineLink } from '@/components/InlineLink';
import FAQSchema from '@/components/FAQSchema';
import FAQAnswer from '@/components/FAQAnswer';

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

const faqs = [
  {
    question: 'How can I contact Chalky Infotech for immediate recruitment support?',
    answer: <>You can reach our <InlineLink href="/about">recruitment experts</InlineLink> via our contact form, email at <a href="mailto:info@chalkyinfo.com" className="inline-link">info@chalkyinfo.com</a>, or by calling our UK or India offices directly. We respond to all urgent staffing inquiries within 24 hours to ensure <InlineLink href="/services/contract-recruitment-services">rapid requirement delivery</InlineLink>.</>
  },
  {
    question: 'What information should I provide when requesting a recruitment proposal from Chalky Infotech?',
    answer: <>To provide a tailored proposal, we recommend sharing the job descriptions, expected volume of hires, required technical stack, and your preferred engagement model (<InlineLink href="/services/permanent-recruitment-services">permanent</InlineLink>, <InlineLink href="/services/contract-recruitment-services">contract</InlineLink>, or <InlineLink href="/services/managed-recruitment-services">RPO</InlineLink>). The more detail you provide, the faster we can map our talent network.</>
  },
  {
    question: 'How long does the typical tech hiring process take with Chalky Infotech?',
    answer: <>Our streamlined <InlineLink href="/services/it-recruitment-services">tech hiring process</InlineLink> typically takes 15-21 days from the initial requirement briefing to the final offer. For urgent <InlineLink href="/services/contract-recruitment-services">contract roles</InlineLink>, we can often present pre-vetted candidates within 48-72 hours.</>
  },
  {
    question: 'Does Chalky Infotech offer scalable recruitment partnership solutions for startups and enterprises?',
    answer: <>Yes, we provide scalable solutions designed to grow with your business. From seed-stage startups needing their first 10 <InlineLink href="/capabilities/software-engineering">engineers</InlineLink> to global enterprises requiring 100+ specialists for <InlineLink href="/services/managed-recruitment-services">digital transformation</InlineLink>, our <InlineLink href="/services">flexible models</InlineLink> adapt to your needs.</>
  },
  {
    question: "What are Chalky Infotech's staffing agency fees for permanent and contract placements?",
    answer: <>Our fee structure is competitive and based on the industry standard for the specific engagement model (contingency or <InlineLink href="/services/executive-recruitment-services">retained</InlineLink>). We provide transparent pricing and volume-based discounts for long-term <InlineLink href="/services/permanent-recruitment-services">recruitment partnerships</InlineLink>.</>
  },
  {
    question: "How does Chalky Infotech's global talent acquisition support work for remote hiring?",
    answer: <>We leverage our international hubs to source remote talent across multiple time zones. We assist with cultural alignment, technical vetting, and <InlineLink href="/right-to-work">local compliance</InlineLink> to ensure your <InlineLink href="/services/remote-hiring-services">remote workforce</InlineLink> is both skilled and legally integrated.</>
  },
  {
    question: "Can I schedule a workforce consultancy session with Chalky Infotech's sector experts?",
    answer: <>Absolutely. We offer strategic <InlineLink href="/services/onsite-recruitment-services">workforce consultancy</InlineLink> to help you plan your hiring roadmap, analyze market salary benchmarks, and optimize your employer branding to attract top-tier <InlineLink href="/capabilities">technology talent</InlineLink>.</>
  },
  {
    question: 'What geographic locations does Chalky Infotech support for on-site hiring?',
    answer: <>While we operate globally, we provide dedicated <InlineLink href="/services/onsite-recruitment-services">on-site recruitment support</InlineLink> primarily in the UK and India. However, we can facilitate on-site partnerships in other regions depending on the scale and duration of the project.</>
  },
  {
    question: 'How does Chalky Infotech handle data privacy and security during the recruitment lifecycle?',
    answer: <>Security is paramount. We are fully <InlineLink href="/gdpr">GDPR</InlineLink> compliant and utilize secure, encrypted platforms for <InlineLink href="/privacy-policy">candidate data management</InlineLink>. We ensure that sensitive information is only shared with authorized stakeholders throughout the hiring lifecycle.</>
  }
];

export default function ContactFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const schemaItems = faqs.map((faq) => ({
    question: faq.question,
    answer: extractText(faq.answer),
  }));

  return (
    <section className="py-24 bg-white">
      <FAQSchema items={schemaItems} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-4 text-[#1A1A1A]"
          >
            Frequently Asked <span className="text-[#7A1F5C]">Questions</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-[#8A8A8A] text-lg"
          >
            Find quick answers to common questions about our services.
          </motion.p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${openIndex === index ? 'border-[#7A1F5C] shadow-md bg-white' : 'border-[#EFE7DD] bg-[#F9F6F0] hover:border-[#7A1F5C]/30'}`}
            >
              <h3 className="m-0">
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
                aria-controls={`contact-faq-${index}`}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className={`font-bold text-lg ${openIndex === index ? 'text-[#7A1F5C]' : 'text-[#1A1A1A]'}`}>
                  {faq.question}
                </span>
                <ChevronDown 
                  size={20} 
                  className={`flex-shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-[#7A1F5C]' : 'text-[#8A8A8A]'}`} 
                />
              </button>
              </h3>

              <FAQAnswer open={openIndex === index} id={`contact-faq-${index}`}>
                <div className="px-6 pb-6 text-[#8A8A8A] leading-relaxed">
                  {faq.answer}
                </div>
              </FAQAnswer>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
