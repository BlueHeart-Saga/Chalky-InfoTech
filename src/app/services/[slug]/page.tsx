import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SERVICES, SERVICES_DETAILED } from '@/constants';
import PageHero from '@/components/PageHero';
import CTASection from '@/components/CTASection';
import ServiceOverview from '@/sections/service-detail/ServiceOverview';
import ServiceBenefits from '@/sections/service-detail/ServiceBenefits';
import IndustrySupport from '@/sections/service-detail/IndustrySupport';
import ServiceProcess from '@/sections/service-detail/ServiceProcess';
import WhyChooseService from '@/sections/service-detail/WhyChooseService';
import ServiceFAQ from '@/sections/service-detail/ServiceFAQ';
import RelatedServices from '@/sections/service-detail/RelatedServices';
import SectionNavbar from '@/components/SectionNavbar';
import AnchorJumpLinks from '@/components/AnchorJumpLinks';
import FAQSchema from '@/components/FAQSchema';
import { stripLinks } from '@/components/InlineLink';

import { buildPageMetadataWithImage } from '@/lib/seo-images';

const SERVICE_IMAGES: Record<string, string> = {
  'contract-recruitment-services': '/services/contract.png',
  'onsite-recruitment-services': '/services/onsite.png',
  'permanent-recruitment-services': '/services/permanent.png',
  'temporary-recruitment-services': '/services/temporary.png',
};

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES_DETAILED.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };

  const imagePath = SERVICE_IMAGES[slug] || '/hero-services.png';
  const title = service.metaInfo?.title || `${service.label} Solutions | Chalky Infotech`;
  const description = service.metaInfo?.description || `Professional ${service.label.toLowerCase()} services helping organizations scale through strategic workforce solutions and specialized talent acquisition across multiple industries.`;
  const keywordsStr = service.metaInfo?.keywords || `${service.label}, recruitment solutions, staffing services, workforce solutions, talent acquisition, Chalky Infotech`;
  const keywords = keywordsStr.split(',').map(k => k.trim());

  return buildPageMetadataWithImage({
    title,
    description,
    keywords,
    url: `/services/${slug}`,
    path: imagePath,
    alt: `${service.label} - Chalky Infotech Specialist Recruitment`
  });
}
export async function generateStaticParams() {
  return SERVICES_DETAILED.map((service) => ({
    slug: service.slug,
  }));
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = SERVICES_DETAILED.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  const imagePath = SERVICE_IMAGES[slug] || '/hero-services.png';

  // Structured Data (JSON-LD)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.label,
    description: service.desc,
    image: `https://chalkyinfo.com${imagePath}`,
    provider: {
      '@type': 'Organization',
      name: 'Chalky Infotech',
      url: 'https://chalkyinfo.com',
    },
    areaServed: ['UK', 'India'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: service.label,
      itemListElement: service.benefits.map((benefit) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: benefit.title,
          description: stripLinks(benefit.description)
        }
      }))
    }
  };

  const sections = [
    { label: 'Top', id: 'hero' },
    { label: 'Overview', id: 'overview' },
    { label: 'Benefits', id: 'benefits' },
    { label: 'Industries', id: 'industries' },
    { label: 'Process', id: 'process' },
    { label: 'Why Us', id: 'why-choose' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Related', id: 'related' }
  ];

  const jumpLinks = [
    { label: 'Overview', id: 'overview' },
    { label: 'Benefits', id: 'benefits' },
    { label: 'Process', id: 'process' },
    { label: 'Why Us', id: 'why-choose' },
    { label: 'FAQ', id: 'faq' }
  ];

  const schemaFaqs = service.faqs.map(faq => ({
    question: faq.q,
    answer: faq.a
  }));

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FAQSchema items={schemaFaqs} />
      
      <SectionNavbar sections={sections} />

      <section id="hero">
        <PageHero
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Services', href: '/services' },
            { label: service.label },
          ]}
          badge={service.hero.badge}
          title={service.hero.title}
          subtitle={service.hero.subtitle}
          ctaLabel="Talk to a Specialist"
          ctaHref="/contact"
          secondaryLabel="Explore Jobs"
          secondaryHref="/jobs"
          imageSrc={service.hero.image}
          imageAlt={`${service.label} expertise`}
        />
      </section>

      <AnchorJumpLinks links={jumpLinks} />

      <section id="overview"><ServiceOverview overview={service.overview} serviceLabel={service.label} serviceSlug={service.slug} /></section>
      <section id="benefits"><ServiceBenefits
  benefits={service.benefits}
  serviceLabel={service.label}
  headingLabel={service.overview.benefitsHeadingLabel}
  headingTitle={service.overview.benefitsTitle}
  headingDescription={service.overview.benefitsDescription}
/></section>
      <section id="industries"><IndustrySupport
  industries={service.overview.industries}
  serviceLabel={service.label}
  serviceSlug={service.slug}
  supportHeadingLabel={service.overview.supportHeadingLabel}
  supportTitle={service.overview.supportTitle}
  supportDescription={service.overview.supportDescription}
  supportSecondDescription={service.overview.supportSecondDescription}
  supportDifferentiators={service.overview.differentiators}
  supportClientTitle={service.overview.supportClientTitle}
  supportClientDescription={service.overview.supportClientDescription}
/></section>
      <section id="process"><ServiceProcess
  steps={service.process}
  serviceLabel={service.label}
  serviceSlug={service.slug}
  processHeadingLabel={service.overview.processHeadingLabel}
  processTitle={service.overview.processTitle}
  processDescription={service.overview.processDescription}
/></section>
      <section id="why-choose">
 <WhyChooseService
  serviceLabel={service.label}
  serviceSlug={service.slug}
  features={service.features}
  advantageHeadingLabel={service.overview.advantageHeadingLabel}
  advantageTitle={service.overview.advantageTitle}
  advantageDescription={service.overview.advantageDescription}
  advantageTitleHighlight={service.overview.advantageTitleHighlight}

  partnerHeadingLabel={service.overview.partnerHeadingLabel}
  partnerTitle={service.overview.partnerTitle}
  partnerTitleHighlight={service.overview.partnerTitleHighlight}
  partnerDescription={service.overview.partnerDescription}
/>
</section>
      <section id="faq"><ServiceFAQ faqs={service.faqs} serviceLabel={service.label} /></section>
      <section id="related"><RelatedServices currentSlug={service.slug} /></section>

      <section id="cta">
        <CTASection 
          title={`Scale Your Team with ${service.label} `}
          subtitle={`Partner with our ${service.label.toLowerCase()} experts to access flexible [workforce solutions](/services) and [top-tier talent](/capabilities) tailored to your [project needs](/contact).`}
          primaryLabel="Hire Talent"
          primaryHref="/contact"
          secondaryLabel="Talk To Our Team"
          secondaryHref="/contact"
        />
      </section>
    </div>
  );
}
