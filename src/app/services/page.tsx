import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import CTASection from '@/components/CTASection';
import ServicesOverview from '@/sections/services/ServicesOverview';
import CoreRecruitmentSolutions from '@/sections/services/CoreRecruitmentSolutions';
import WorkforceModels from '@/sections/services/WorkforceModels';
import IndustryExpertise from '@/sections/services/IndustryExpertise';
import RecruitmentProcess from '@/sections/services/RecruitmentProcess';
import WhyChooseServices from '@/sections/services/WhyChooseServices';
import SpecializedHiring from '@/sections/services/SpecializedHiring';
import GlobalWorkforceSupport from '@/sections/services/GlobalWorkforceSupport';
import ServiceMetrics from '@/sections/services/ServiceMetrics';
import ClientSuccessApproach from '@/sections/services/ClientSuccessApproach';
import ServicesFAQ from '@/sections/services/ServicesFAQ';
import SearchMethodology from '@/sections/services/SearchMethodology';
import SectionNavbar from '@/components/SectionNavbar';
import HumanexShowcase from '@/components/HumanexShowcase';
import AnchorJumpLinks from '@/components/AnchorJumpLinks';

import heroImg from '@/assets/Services/Hero/2.png';

import { buildPageMetadataWithImage, SEO_IMAGE_CONFIG } from '@/lib/seo-images';

export const metadata = buildPageMetadataWithImage({
  title: 'Recruitment Services UK | Executive, Managed',
  description: 'Chalky Infotech is a recruitment company in UK offering specialist recruitment services, workforce solutions and talent acquisition across multiple sectors.',
  keywords: ['recruitment solutions UK', 'workforce solutions UK', 'IT Recruitment Services services', 'specialist recruitment agency', 'contract staffing UK', 'permanent recruitment UK', 'on-site hiring support', 'managed workforce solutions'],
  url: '/services',
  path: SEO_IMAGE_CONFIG.services.path,
  alt: SEO_IMAGE_CONFIG.services.alt
});

const SERVICES_JUMP_LINKS = [
  { label: 'Overview', id: 'overview' },
  { label: 'Solutions', id: 'solutions' },
  { label: 'Success Approach', id: 'success' },
  { label: 'Expertise', id: 'expertise' },
  { label: 'Process', id: 'process' },
  { label: 'Why Chalky', id: 'why-choose' },
  { label: 'FAQ', id: 'faq' }
];

export default function ServicesPage() {
  const sections = [
    { label: 'Top', id: 'hero' },
    { label: 'Overview', id: 'overview' },
    { label: 'Solutions', id: 'solutions' },
    { label: 'Success Approach', id: 'success' },
    { label: 'Expertise', id: 'expertise' },
    { label: 'Process', id: 'process' },
    // { label: 'Methodology', id: 'methodology' },
    { label: 'Why Us', id: 'why-choose' },
    { label: 'Specialized', id: 'specialized' },
    { label: 'Workforce', id: 'global' },
    { label: 'HR Platform', id: 'humanex' },
    { label: 'Metrics', id: 'metrics' },
    { label: 'FAQ', id: 'faq' }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <SectionNavbar sections={sections} />

      <section id="hero">
        <PageHero
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Services' },
          ]}
          badge="What We Do"
          title="Recruitment Company in UK"
          titleHighlight="For Every Sector"
          subtitle="A specialist recruitment company in UK, connecting businesses with [skilled talent](/jobs) across [competitive industries](/industries) with speed, precision, and [integrity](/about)."
          ctaLabel="Start Hiring Today"
          ctaHref="/contact"
          secondaryLabel="Browse Jobs"
          secondaryHref="/jobs"
          imageSrc={heroImg.src}
          imageAlt="Chalky Infotech specialist consultants"
        />
      </section>

      <AnchorJumpLinks links={SERVICES_JUMP_LINKS} />

      <section id="overview"><ServicesOverview /></section>
      <section id="solutions"><CoreRecruitmentSolutions /></section>
      <section id="success"><ClientSuccessApproach /></section>
      <section id="expertise"><IndustryExpertise /></section>
      <section id="process"><RecruitmentProcess /></section>
      {/* <section id="methodology"><SearchMethodology /></section> */}
      <section id="why-choose"><WhyChooseServices /></section>
      <section id="specialized"><SpecializedHiring /></section>
      <section id="global"><GlobalWorkforceSupport /></section>
      <section id="humanex"><HumanexShowcase /></section>
      <section id="metrics"><ServiceMetrics /></section>
      <section id="faq"><ServicesFAQ /></section>

      <section id="cta">
        <CTASection
          title="Build High-Performance Teams"
          subtitle="Partner with our [recruitment specialists](/about) to access scalable [workforce solutions](/services/managed-recruitment-services) and exceptional talent across [diverse industries](/industries)."
          primaryLabel="Hire Talent"
          primaryHref="/contact"
          secondaryLabel="Talk To Our Team"
          secondaryHref="/contact"
        />
      </section>
    </div>
  );
}
