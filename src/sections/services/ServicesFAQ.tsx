'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import FAQAnswer from '@/components/FAQAnswer';
import { RichText, stripLinks } from '@/components/InlineLink';

const FAQS = [
  {
    question: 'What core IT recruitment services does Chalky Infotech provide?',
    answer: 'Chalky Infotech offers a comprehensive suite of [IT recruitment services](/services/it-recruitment-services), including [permanent placement](/services/permanent-recruitment-services), [contract staffing](/services/contract-recruitment-services), and temporary workforce solutions. We specialize in sourcing top-tier talent for roles in software development, cloud computing, cybersecurity, and data science across global markets.',
  },
  {
    question: "How does Chalky Infotech's contract staffing model support agile project delivery?",
    answer: 'Our [contract staffing solutions](/services/contract-recruitment-services) are designed for agility, allowing organizations to scale their technical teams rapidly for short-term projects or specialized requirements. We maintain a pre-vetted database of [IT contractors](/capabilities/software-engineering) ready to integrate into your agile workflows immediately.',
  },
  {
    question: 'Can Chalky Infotech source specialized cloud and DevOps engineering talent globally?',
    answer: 'Yes, we have extensive experience in global talent acquisition for [cloud infrastructure and DevOps roles](/capabilities/cloud-devops). Whether you need AWS, Azure, or GCP experts, our recruiters utilize advanced mapping technologies to find niche specialists in the UK, India, and [beyond](/services/remote-hiring-services).',
  },
  {
    question: "What is Chalky Infotech's process for executive search and leadership hiring in technology?",
    answer: 'Our [executive search process](/services/executive-recruitment-services) is data-driven and highly confidential. We identify and engage high-impact [technology leaders](/capabilities/product-technology-leadership) — from CTOs to VPs of Engineering — who possess both the technical depth and strategic vision to drive organizational growth.',
  },
  {
    question: 'How does Chalky Infotech ensure candidate quality in high-volume temporary recruitment?',
    answer: 'For high-volume hiring, we implement a rigorous multi-stage screening process that includes technical assessments, cultural fit interviews, and thorough background verification. This ensures that even rapid [temporary placements](/services/temporary-recruitment-services) meet our high professional standards.',
  },
  {
    question: "What are the benefits of Chalky Infotech's On-Site recruitment partnership model?",
    answer: 'Our [On-Site recruitment partnership model](/services/onsite-recruitment-services) provides dedicated recruitment experts who work within your organization. This partnership streamlines communication, deeply aligns hiring with your corporate culture, and significantly reduces overall time-to-hire and cost-per-hire.',
  },
  {
    question: 'Does Chalky Infotech support offshore and nearshore workforce development?',
    answer: 'Absolutely. We help organizations build scalable [offshore delivery centers](/services/remote-hiring-services) and nearshore teams. We handle the entire recruitment lifecycle, from sourcing and screening to onboarding support in cost-effective [global talent hubs](/about).',
  },
  {
    question: 'How does Chalky Infotech handle international payroll and compliance for remote workers?',
    answer: 'We provide comprehensive guidance and support for [global workforce compliance](/services/managed-recruitment-services), ensuring that all international hires meet local employment laws, tax requirements, and [Right To Work](/right-to-work) regulations, regardless of where they are located.',
  },
  {
    question: 'What is the typical turnaround time for filling niche technical roles with Chalky Infotech?',
    answer: 'While timelines vary by specialty, our average time-to-fill for niche technical roles is 15-21 days. This efficiency is powered by our proactive talent pipelining and deep expertise in [specialized technology domains](/capabilities).',
  }
];

export default function ServicesFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(faq => ({
      '@type': 'Question',
      name: stripLinks(faq.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripLinks(faq.answer)
      }
    }))
  };

  return (
    <section className="py-24 bg-[#ffffff]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#7A1F5C]/10 text-[#7A1F5C] text-xs font-bold uppercase tracking-widest mb-4">
            Common Questions
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-[#1A1A1A] mb-4">
            Service <span className="text-[#7A1F5C]">FAQs</span>
          </h2>
          <p className="text-[#8A8A8A]">
            Everything you need to know about our recruitment ecosystem.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className={`bg-white rounded-2xl border transition-all duration-300 ${openIndex === i ? 'border-[#7A1F5C]/30 shadow-xl shadow-[#7A1F5C]/5' : 'border-[#EFE7DD] hover:border-[#7A1F5C]/20'}`}
            >
              <h3 className="m-0">
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                aria-expanded={openIndex === i}
                aria-controls={`services-faq-${i}`}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className={`font-bold transition-colors ${openIndex === i ? 'text-[#7A1F5C]' : 'text-[#1A1A1A]'}`}>
                  {faq.question}
                </span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${openIndex === i ? 'bg-[#7A1F5C] text-white rotate-180' : 'bg-[#F5F0E8] text-[#7A1F5C]'}`}>
                  {openIndex === i ? <Minus size={16} /> : <Plus size={16} />}
                </div>
              </button>
              </h3>
              <FAQAnswer open={openIndex === i} id={`services-faq-${i}`}>
                <div className="px-6 pb-6 text-[#8A8A8A] text-sm leading-relaxed border-t border-[#EFE7DD]/50 pt-4">
                  <RichText text={faq.answer} />
                </div>
              </FAQAnswer>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

