'use client';

import React from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CTASection from '@/components/CTASection';
import { CapabilityData } from '@/constants/capabilitiesData';
import { ArrowRight, CheckCircle2, Cpu, Code2, Cloud, Database, ShieldCheck, Building2, Award, Sparkles, Layers, Search, UserCheck, Check, Users, Clock, Globe, TrendingUp } from 'lucide-react';
import heroImg from '@/assets/Services/Hero/2.png';
const renderIntroContent = (content: string, capabilitySlug: string) => {
  const boldTerms = [
    'AI & Machine Learning recruitment services UK',
    'Artificial Intelligence',
    'Machine Learning',
    'Generative AI',
    'Large Language Models',
    'Natural Language Processing',
    'Computer Vision',
  ];

  const slugIntroLinkTerms: Record<string, string[]> = {
    'data-analytics': ['Data Analytics Recruitment Services UK'],
    cybersecurity: ['Cybersecurity Recruitment Services UK'],
    'enterprise-technology': ['Enterprise Technology Recruitment Services UK'],
    'quality-engineering': ['qualified quality engineering and testing professionals'],
    'product-technology-leadership': ['experienced product management professionals'],
  };
  const linkTerms = [
    'qualified professionals',
    'qualified software developers',
    'specialist technical team',
    'recruitment requirements',
    'technical capabilities',
    'cloud engineers and DevOps specialists',
    'Cloud Engineering Recruitment Services UK',
    'digital products',
    ...(slugIntroLinkTerms[capabilitySlug] || []),
  ];
  const aiIntroLinkTargets: Record<string, string> = {
    'qualified professionals': '/services/it-recruitment-services',
    'specialist technical team': '/services',
    'recruitment requirements': '/services',
  };
  const softwareIntroLinkTargets: Record<string, string> = {
    'qualified software developers': '/services/it-recruitment-services',
    'technical capabilities': '/services/it-recruitment-services',
    'digital products': '/services',
  };
  const cloudIntroLinkTargets: Record<string, string> = {
    'cloud engineers and DevOps specialists': '/services/it-recruitment-services',
    'Cloud Engineering Recruitment Services UK': '/services',
  };
  const dataAnalyticsIntroLinkTargets: Record<string, string> = {
    'Data Analytics Recruitment Services UK': '/services',
    'qualified professionals': '/industries/it-technology',
  };
  const cybersecurityIntroLinkTargets: Record<string, string> = {
    'Cybersecurity Recruitment Services UK': '/services',
    'qualified professionals': '/industries/it-technology',
  };
  const enterpriseTechnologyIntroLinkTargets: Record<string, string> = {
    'Enterprise Technology Recruitment Services UK': '/services',
    'qualified professionals': '/industries/it-technology',
  };
  const qualityEngineeringIntroLinkTargets: Record<string, string> = {
    'qualified quality engineering and testing professionals': '/industries/it-technology',
  };
  const productTechnologyLeadershipIntroLinkTargets: Record<string, string> = {
    'experienced product management professionals': '/industries/it-technology',
  };

  const escapedTerms = [...boldTerms, ...linkTerms].map(term =>
    term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );

  const regex = new RegExp(`(${escapedTerms.join('|')})`, 'g');

  return content.split(/\n\n+/).map((paragraph, index) => (
    <p
      key={index}
      className={`text-base sm:text-lg text-gray-600 leading-relaxed max-w-4xl ${
        index > 0 ? 'mt-4' : ''
      }`}
    >
      {paragraph.split(regex).map((part, i) => {
        if (boldTerms.includes(part)) {
          return (
            <strong key={i} className="text-[#1A1A1A]">
              {part}
            </strong>
          );
        }
        if (capabilitySlug === 'ai-machine-learning' && aiIntroLinkTargets[part]) {
          return (
            <Link
              key={i}
              href={aiIntroLinkTargets[part]}
              className="text-[#7A1F5C] font-semibold hover:underline transition-all"
            >
              {part}
            </Link>
          );
        }
        if (capabilitySlug === 'software-engineering' && softwareIntroLinkTargets[part]) {
          return (
            <Link
              key={i}
              href={softwareIntroLinkTargets[part]}
              className="text-[#7A1F5C] font-semibold hover:underline transition-all"
            >
              {part}
            </Link>
          );
        }
        if (capabilitySlug === 'cloud-devops' && cloudIntroLinkTargets[part]) {
          return (
            <Link
              key={i}
              href={cloudIntroLinkTargets[part]}
              className="text-[#7A1F5C] font-semibold hover:underline transition-all"
            >
              {part}
            </Link>
          );
        }
        const pageIntroLinkTargets =
          capabilitySlug === 'data-analytics'
            ? dataAnalyticsIntroLinkTargets
            : capabilitySlug === 'cybersecurity'
              ? cybersecurityIntroLinkTargets
              : capabilitySlug === 'enterprise-technology'
                ? enterpriseTechnologyIntroLinkTargets
                : capabilitySlug === 'quality-engineering'
                  ? qualityEngineeringIntroLinkTargets
                  : capabilitySlug === 'product-technology-leadership'
                    ? productTechnologyLeadershipIntroLinkTargets
                : null;
        if (pageIntroLinkTargets && pageIntroLinkTargets[part]) {
          return (
            <Link
              key={i}
              href={pageIntroLinkTargets[part]}
              className="text-[#7A1F5C] font-semibold hover:underline transition-all"
            >
              {part}
            </Link>
          );
        }
        return part;
      })}
    </p>
  ));
};

const renderAiCapabilityLinks = (text: string, capabilitySlug: string) => {
  const aiLinkTargets: Record<string, string> = {
    'permanent opportunities': '/services/permanent-recruitment-services',
    'contract-based requirements': '/services/contract-recruitment-services',
    'programming languages, frameworks, platforms, and tools': '/services/it-recruitment-services',
    'AI and machine learning applications': '/services',
    'candidate sourcing approach': '/services',
  };
  const softwareLinkTargets: Record<string, string> = {
    'technical requirements': '/services/it-recruitment-services',
    'development tools': '/services/it-recruitment-services',
    'software applications': '/services',
    'structured recruitment process': '/services',
    'business requirements': '/services',
  };
  const cloudLinkTargets: Record<string, string> = {
    'long-term positions': '/services/permanent-recruitment-services',
    'short-term technical requirements': '/services/contract-recruitment-services',
    'flexible remote working arrangements': '/services/remote-hiring-services',
    'senior technology leaders': '/services/executive-recruitment-services',
  };
  const dataAnalyticsLinkTargets: Record<string, string> = {
    'targeted recruitment and talent sourcing': '/services/it-recruitment-services',
    'long-term positions': '/services/permanent-recruitment-services',
    'short-term technical requirements': '/services/contract-recruitment-services',
    'flexible remote hiring': '/services/remote-hiring-services',
    'senior technology professionals': '/services/executive-recruitment-services',
  };
  const cybersecurityLinkTargets: Record<string, string> = {
    'targeted recruitment and talent sourcing': '/services/it-recruitment-services',
    'long-term positions': '/services/permanent-recruitment-services',
    'urgent technical requirements': '/services/contract-recruitment-services',
    'flexible remote hiring': '/services/remote-hiring-services',
    'senior information security leaders': '/services/executive-recruitment-services',
  };
  const enterpriseTechnologyLinkTargets: Record<string, string> = {
    'targeted recruitment and talent sourcing': '/services/it-recruitment-services',
    'long-term positions': '/services/permanent-recruitment-services',
    'short-term technical assignments': '/services/contract-recruitment-services',
    'flexible remote hiring': '/services/remote-hiring-services',
    'senior technology leaders': '/services/executive-recruitment-services',
  };
  const qualityEngineeringLinkTargets: Record<string, string> = {
    'Quality Engineering Recruitment Services UK': '/services',
    'targeted candidate sourcing': '/services/it-recruitment-services',
    'long-term technology team': '/services/permanent-recruitment-services',
    'specialist testing requirements': '/services/contract-recruitment-services',
    'flexible remote hiring arrangements': '/services/remote-hiring-services',
    'senior technology professionals': '/services/executive-recruitment-services',
  };
  const productTechnologyLeadershipLinkTargets: Record<string, string> = {
    'Product Management Recruitment Services UK': '/services',
    'targeted candidate sourcing': '/services/it-recruitment-services',
    'long-term product team': '/services/permanent-recruitment-services',
    'temporary resource requirements': '/services/temporary-recruitment-services',
    'flexible remote hiring arrangements': '/services/remote-hiring-services',
    'senior leaders': '/services/executive-recruitment-services',
  };
  const linkTargets =
    capabilitySlug === 'ai-machine-learning'
      ? aiLinkTargets
      : capabilitySlug === 'software-engineering'
        ? softwareLinkTargets
        : capabilitySlug === 'cloud-devops'
          ? cloudLinkTargets
          : capabilitySlug === 'data-analytics'
            ? dataAnalyticsLinkTargets
            : capabilitySlug === 'cybersecurity'
              ? cybersecurityLinkTargets
              : capabilitySlug === 'enterprise-technology'
                ? enterpriseTechnologyLinkTargets
                : capabilitySlug === 'quality-engineering'
                  ? qualityEngineeringLinkTargets
                  : capabilitySlug === 'product-technology-leadership'
                    ? productTechnologyLeadershipLinkTargets
                    : null;
  if (!linkTargets) return text;

  const terms = Object.keys(linkTargets).map(term =>
    term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  const regex = new RegExp(`(${terms.join('|')})`, 'g');

  return text.split(regex).map((part, index) =>
    linkTargets[part] ? (
      <Link
        key={index}
        href={linkTargets[part]}
        className={
          capabilitySlug === 'ai-machine-learning' ||
          capabilitySlug === 'software-engineering' ||
          capabilitySlug === 'cloud-devops' ||
          capabilitySlug === 'data-analytics' ||
          capabilitySlug === 'cybersecurity' ||
          capabilitySlug === 'enterprise-technology' ||
          capabilitySlug === 'quality-engineering' ||
          capabilitySlug === 'product-technology-leadership'
            ? 'text-[#7A1F5C] font-semibold hover:underline transition-all'
            : 'font-bold hover:underline'
        }
      >
        {part}
      </Link>
    ) : (
      part
    )
  );
};

interface CapabilityDetailClientProps {
  capability: CapabilityData;
}

const ICON_MAP: Record<string, any> = {
  Cpu,
  Code2,
  Cloud,
  Database,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Award
};

export default function CapabilityDetailClient({ capability }: CapabilityDetailClientProps) {
  const IconComp = ICON_MAP[capability.icon] || Cpu;

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. HERO SECTION */}
    <PageHero
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Capabilities', href: '/capabilities' },
    { label: capability.title },
  ]}
  badge={capability.hero.badge}
  title={capability.title}
  subtitle={capability.heroDesc}
  ctaLabel={capability.hero.ctaLabel}
  ctaHref="#contact-cta"
  secondaryLabel={capability.hero.secondaryLabel}
  secondaryHref="#roles-provided"
  imageSrc={heroImg.src}
  imageAlt={capability.hero.imageAlt}
/>

      {/* 2. INTRODUCTION SECTION */}
      <section className="py-16 bg-[#FAF5FF] border-b border-[#7A1F5C]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-[#7A1F5C]/20 shadow-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#7A1F5C] text-white flex items-center justify-center shrink-0">
                <IconComp size={20} />
              </div>
             <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-3 py-1 rounded-md">
  {capability.intro.label}
</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1AS] mb-4">
  {capability.intro.heading}
</h2>
            <div>
  {renderIntroContent(capability.intro.content, capability.slug)}
</div>
          </div>
        </div>
      </section>

      {/* 3. TALENT WE PROVIDE (ROLES & FOCUS TABLE/CARDS) */}
      <section id="roles-provided" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
             {capability.roles.label}
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
              {capability.roles.heading}
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mt-3">
              {renderAiCapabilityLinks(capability.roles.description, capability.slug)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capability.rolesDetailed.map((role, idx) => (
              <div
                key={role.title}
                className="bg-[#FAF8F5] p-6 rounded-2xl border border-[#EFE7DD] hover:border-[#7A1F5C]/40 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#7A1F5C] bg-[#7A1F5C]/10 px-3 py-1 rounded-md">
                      ROLE #{idx + 1}
                    </span>
                    <CheckCircle2 size={18} className="text-[#7A1F5C] opacity-70 group-hover:opacity-100" />
                  </div>
                  <h3 className="font-semibold text-lg text-[#1A1A1A] group-hover:text-[#7A1F5C] transition-colors mb-2">
                    {role.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-medium">
                    {role.focus}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SPECIALIZED EXPERTISE */}
      <section className="py-20 bg-[#F5F0E8]/50 border-y border-[#EFE7DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
           <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
  {capability.domainCompetencies.label}
</span>

<h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
  {capability.domainCompetencies.heading}
</h2>

<p className="text-gray-600 text-base sm:text-lg mt-3">
  {capability.domainCompetencies.description}
</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3.5 max-w-5xl mx-auto">
            {capability.expertiseTags.map((tag) => (
              <div
                key={tag}
                className="bg-white px-5 py-3 rounded-2xl border border-[#EFE7DD] text-[#1A1A1A] font-semibold text-sm sm:text-base hover:border-[#7A1F5C] hover:bg-[#7A1F5C] hover:text-white transition-all shadow-xs cursor-default flex items-center gap-2.5"
              >
                <Sparkles size={16} className="text-[#7A1F5C] group-hover:text-white" />
                <span>{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TECHNOLOGY ECOSYSTEM */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
  {capability.technologyStack.label}
</span>

<h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
  {capability.technologyStack.heading}
</h2>

<p className="text-gray-600 text-base sm:text-lg mt-3">
  {capability.slug === 'ai-machine-learning' || capability.slug === 'software-engineering'
    ? renderAiCapabilityLinks(capability.technologyStack.description, capability.slug)
    : capability.technologyStack.description}
</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {capability.techEcosystem.map((group) => (
              <div
                key={group.category}
                className="bg-[#FAF8F5] p-8 rounded-3xl border border-[#EFE7DD] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold text-[#1A1A1A] mb-4 pb-3 border-b border-[#EFE7DD] flex items-center justify-between">
                    <span>{group.category}</span>
                    <span className="text-xs font-semibold text-[#7A1F5C] uppercase tracking-widest bg-[#7A1F5C]/10 px-3 py-1 rounded-md">
                      {group.items.length} {group.type.toUpperCase()}
                    </span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#EFE7DD] text-[#1A1A1A] font-semibold text-sm shadow-2xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BUSINESS USE CASES */}
      <section className="py-20 bg-[#FAF8F5] border-t border-[#EFE7DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
  {capability.businessImpact.label}
</span>

<h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
  {capability.businessImpact.heading}
</h2>
<p className="mt-4 text-gray-600 max-w-3xl mx-auto">
  {capability.slug === 'ai-machine-learning' || capability.slug === 'software-engineering'
    ? renderAiCapabilityLinks(capability.businessImpact.description, capability.slug)
    : capability.businessImpact.description}
</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {capability.businessImpact.items.map((item) => (
  <div
    key={item.title}
    className="bg-white p-6 rounded-2xl border border-[#EFE7DD] shadow-sm flex items-start gap-4 hover:border-[#7A1F5C]/40 transition-all"
  >
    <div className="w-10 h-10 rounded-xl bg-[#7A1F5C]/10 text-[#7A1F5C] flex items-center justify-center shrink-0 font-bold">
      <Check size={18} />
    </div>

    <div>
      <h4 className="font-semibold text-base sm:text-lg text-[#1A1A1A] mb-1">
        {item.title}
      </h4>

      <p className="text-sm text-gray-600">
        {renderAiCapabilityLinks(item.description, capability.slug)}
      </p>
    </div>
  </div>
))}      </div>
        </div>
      </section>

      {/* 7. HOW WE HELP (5-STEP RECRUITMENT PROCESS) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
  {capability.recruitmentProcess.label}
</span>

<h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
  {capability.recruitmentProcess.heading}
</h2>

<p className="text-base text-gray-600 mt-4 leading-relaxed">
  {renderAiCapabilityLinks(capability.recruitmentProcess.description, capability.slug)}
</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
           {capability.recruitmentProcess.steps.map((p) => (
              <div key={p.step} className="bg-[#FAF8F5] p-6 rounded-2xl border border-[#EFE7DD] flex flex-col justify-between h-full">
                <div>
                  <span className="text-3xl font-bold text-[#7A1F5C] block mb-2">{p.step}</span>
                  <h3 className="font-semibold text-lg text-[#1A1A1A] mb-2">{p.name}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {capability.slug === 'data-analytics' ||
                    capability.slug === 'cybersecurity' ||
                    capability.slug === 'enterprise-technology' ||
                    capability.slug === 'quality-engineering' ||
                    capability.slug === 'product-technology-leadership'
                      ? renderAiCapabilityLinks(p.desc, capability.slug)
                      : p.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="py-20 bg-white border-t border-[#EFE7DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-md inline-block mb-4">
  {capability.whyChoose.label}
</span>

<h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] leading-tight">
  {capability.whyChoose.heading}
</h2>

<p className="text-base text-gray-600 mt-4 leading-relaxed">
  {capability.slug === 'ai-machine-learning' || capability.slug === 'software-engineering'
    ? renderAiCapabilityLinks(capability.whyChoose.description, capability.slug)
    : capability.whyChoose.description}
</p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {capability.whyChooseList.map((item, idx) => (
                <div key={idx} className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#EFE7DD] flex items-center gap-3 shadow-2xs hover:bg-white hover:border-[#7A1F5C]/40 transition-all">
                  <div className="w-7 h-7 rounded-full bg-[#7A1F5C]/10 text-[#7A1F5C] flex items-center justify-center shrink-0 text-sm font-bold">
                    ✓
                  </div>
                  <span className="text-sm font-semibold text-[#1A1A1A]">
                    {renderAiCapabilityLinks(item, capability.slug)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. HIRING MODELS (CONNECTED TO SERVICES) */}
<section className="py-20 bg-white">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

    <div className="text-center max-w-3xl mx-auto mb-16">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1F5C] bg-[#7A1F5C]/10 px-4 py-1.5 rounded-full inline-block mb-3">
        {capability.hiringSection.label}
      </span>

      <h2 className="text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight">
        {capability.hiringSection.heading}
      </h2>

      <p className="text-gray-600 text-base sm:text-lg mt-3">
        {capability.hiringSection.description}
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {capability.hiringModels.map((model) => {
        const Icon = ICON_MAP[model.icon] || Users;

        return (
          <div
            key={model.type}
            className="bg-[#FAF8F5] p-8 rounded-3xl border border-[#EFE7DD] flex flex-col justify-between"
          >
            <div>
              <Icon className="w-10 h-10 text-[#7A1F5C] mb-4" />

              <h3 className="font-semibold text-xl text-[#1A1A1A] mb-2">
                {model.type}
              </h3>

              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {renderAiCapabilityLinks(model.description, capability.slug)}
              </p>
            </div>

            <Link
              href={model.href}
              className="text-sm font-semibold text-[#7A1F5C] uppercase tracking-wider flex items-center gap-1"
            >
              Learn More <ArrowRight size={14} />
            </Link>
          </div>
        );
      })}
    </div>

    <div className="mt-12 text-center">
      <Link
  href={capability.hiringSection.viewAllHref}
  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#7A1F5C] text-[#7A1F5C] font-semibold text-sm uppercase tracking-wider hover:bg-[#7A1F5C] hover:text-white transition-all shadow-sm"
>
  {capability.hiringSection.viewAllLabel} →
</Link>
    </div>

  </div>
</section>
      {/* 10. FINAL CTA */}
      <section id="contact-cta">
        <CTASection
        badge={capability.finalCta.badge}
  title={capability.finalCta.title}
  subtitle={capability.finalCta.subtitle}
  primaryLabel={capability.finalCta.primaryLabel}
  primaryHref="/contact"
  secondaryLabel={capability.finalCta.secondaryLabel}
  secondaryHref="/contact"
/>
      </section>
    </div>
  );
}
