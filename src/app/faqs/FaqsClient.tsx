'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Minus, 
  Search, 
  ChevronRight, 
  HelpCircle, 
  MessageSquare, 
  ShieldCheck, 
  Globe, 
  Zap, 
  Users, 
  TrendingUp, 
  Settings,
  Target,
  Briefcase
} from 'lucide-react';
import DownloadPdfButton from '@/components/DownloadPdfButton';
import { ALL_FAQS } from '@/constants/faqsData';
import FAQAnswer from '@/components/FAQAnswer';
import { InlineLink, RichText, stripLinks } from '@/components/InlineLink';

// Icon mapping for categories
const CATEGORY_ICONS: Record<string, any> = {
  "General Recruitment & Chalky Infotech": HelpCircle,
  "IT & Technology Recruitment": Zap,
  "Executive Search & Leadership": TrendingUp,
  "Contract & Temporary Staffing": Briefcase,
  "Global & Remote Hiring": Globe,
  "Industry-Specific Recruitment": Target,
  "Candidate Support & Career Advice": MessageSquare,
  "Client Partnerships & Managed Services": Users,
  "Compliance, Security & GDPR": ShieldCheck,
  "Technical Deep-Dives & Methodologies": Settings
};

export default function FAQsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>(ALL_FAQS[0].category);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const filteredFaqs = useMemo(() => {
    if (!searchQuery) return ALL_FAQS;
    const query = searchQuery.toLowerCase();

    return ALL_FAQS.map(cat => ({
      ...cat,
      items: cat.items.filter(item => 
        item.q.toLowerCase().includes(query) ||
        stripLinks(item.a).toLowerCase().includes(query)
      )
    })).filter(cat => cat.items.length > 0);
  }, [searchQuery]);

  const toggleItem = (category: string, index: number) => {
    const key = `${category}-${index}`;
    setOpenItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const totalResults = useMemo(() => {
    return filteredFaqs.reduce((acc, cat) => acc + cat.items.length, 0);
  }, [filteredFaqs]);

  // Scroll sync for active category
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    const sections = document.querySelectorAll<HTMLElement>('[data-faq-category]');
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);




  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-[#7A1F5C] text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent" />
        </div>
        
        {/* Bottom Right PDF Download */}
        <div className="absolute bottom-8 right-8 z-20 hidden md:block">
          <DownloadPdfButton documentName="FAQs" variant="light" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-widest mb-6"
          >
            Knowledge Center
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-semibold mb-6"
          >
            How Can We <span className="text-[#F5A7CB]">Help You?</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/70 text-lg max-w-2xl mx-auto mb-12"
          >
            Explore our comprehensive knowledge base of 200+ frequently asked questions covering{' '}
            <InlineLink href="/services/remote-hiring-services" tone="light">global recruitment</InlineLink>,{' '}
            <InlineLink href="/services/it-recruitment-services" tone="light">technology staffing</InlineLink>, and{' '}
            <InlineLink href="/services/managed-recruitment-services" tone="light">workforce strategy</InlineLink>.
          </motion.p>

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto relative"
          >
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input 
                type="text"
                placeholder="Search by keyword (e.g. GDPR, IT hiring, remote)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-2xl py-5 pl-14 pr-6 text-white placeholder:text-white/40 focus:bg-white/15 focus:border-white/40 outline-none transition-all shadow-2xl backdrop-blur-sm"
              />
            </div>
            {searchQuery && (
              <div className="mt-4 text-white/60 text-sm">
                Showing {totalResults} results for "{searchQuery}"
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-12">
            
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-1 hidden lg:block">
              <div className="sticky top-32 space-y-2">
                <h3 className="text-[#1A1A1A] font-bold text-sm uppercase tracking-wider mb-6 ml-4">Categories</h3>
                {ALL_FAQS.map((cat, idx) => {
                  const Icon = CATEGORY_ICONS[cat.category] || HelpCircle;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveCategory(cat.category);
                        document.getElementById(cat.category)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
                        activeCategory === cat.category 
                        ? 'bg-[#7A1F5C] text-white shadow-lg shadow-[#7A1F5C]/20' 
                        : 'text-[#1A1A1A]/60 hover:bg-white hover:text-[#7A1F5C]'
                      }`}
                    >
                      <Icon size={18} className={activeCategory === cat.category ? 'text-white' : 'text-[#7A1F5C]'} />
                      <span>{cat.category}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* FAQ List */}
            <div className="lg:col-span-3">
              {filteredFaqs.length > 0 ? (
                <div className="space-y-16">
                  {filteredFaqs.map((cat, catIdx) => {
                    const CategoryIcon = CATEGORY_ICONS[cat.category] || HelpCircle;
                    return (
                      <div key={catIdx} id={cat.category} data-faq-category className="scroll-mt-32">
                        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-[#7A1F5C]/10">
                          <div className="w-10 h-10 rounded-xl bg-[#7A1F5C]/10 flex items-center justify-center text-[#7A1F5C]">
                            <CategoryIcon size={20} />
                          </div>
                          <h2 className="text-2xl font-semibold text-[#1A1A1A]">{cat.category}</h2>
                        </div>
                        <div className="space-y-4">
                          {cat.items.map((item, itemIdx) => {
                            const isOpen = !!openItems[`${cat.category}-${itemIdx}`];
                            const answerId = `faq-${catIdx}-${itemIdx}`;
                            return (
                              <motion.div 
                                key={itemIdx}
                                initial={false}
                                className={`bg-white rounded-2xl border transition-all duration-300 ${isOpen ? 'border-[#7A1F5C]/30 shadow-xl shadow-[#7A1F5C]/5' : 'border-white hover:border-[#7A1F5C]/20 shadow-sm'}`}
                              >
                                <h3 className="m-0">
                                <button
                                  type="button"
                                  onClick={() => toggleItem(cat.category, itemIdx)}
                                  aria-expanded={isOpen}
                                  aria-controls={answerId}
                                  className="w-full flex items-center justify-between p-6 text-left"
                                >
                                  <span className={`font-bold transition-colors ${isOpen ? 'text-[#7A1F5C]' : 'text-[#1A1A1A]'}`}>
                                    {item.q}
                                  </span>
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-[#7A1F5C] text-white rotate-180' : 'bg-[#F5F0E8] text-[#7A1F5C]'}`}>
                                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                                  </div>
                                </button>
                                </h3>
                                <FAQAnswer open={isOpen} id={answerId}>
                                  <div className="px-6 pb-6 text-[#8A8A8A] text-sm leading-relaxed border-t border-[#F5F0E8] pt-4">
                                    <RichText text={item.a} />
                                  </div>
                                </FAQAnswer>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-white">
                  <div className="w-20 h-20 bg-[#F5F0E8] rounded-full flex items-center justify-center mx-auto mb-6 text-[#7A1F5C]/40">
                    <Search size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">No results found</h3>
                  <p className="text-[#8A8A8A]">Try adjusting your search query or browse categories.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Need More Help? */}
      <section className="pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1A1A1A] rounded-[40px] p-8 md:p-16 text-center text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#7A1F5C]/20 rounded-full blur-[120px] -mr-64 -mt-64" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-semibold mb-6">Didn't find your answer?</h2>
              <p className="text-white/60 text-lg mb-10 max-w-xl mx-auto">
                Our <InlineLink href="/about" tone="light">expert consultants</InlineLink> are ready to assist you with any specific queries regarding our{' '}
                <InlineLink href="/services" tone="light">recruitment models</InlineLink>.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a 
                  href="/contact" 
                  className="px-8 py-4 bg-[#7A1F5C] hover:bg-[#9D2877] text-white rounded-full font-bold transition-all flex items-center gap-2 group"
                >
                  Contact Support
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </a>
                <a 
                  href="mailto:info@chalkyinfo.com" 
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-full font-bold transition-all border border-white/10"
                >
                  Email Us Directly
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
