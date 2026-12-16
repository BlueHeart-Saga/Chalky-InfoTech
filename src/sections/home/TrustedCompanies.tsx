'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { InlineLink } from '@/components/InlineLink';

const CLIENT_LOGOS = [
  { src: '/clients/c30.png', name: 'Mphasis' },
  { src: '/clients/c31.png', name: 'Codec' },
  { src: '/clients/c29.png', name: 'Devopstrio' },
  { src: '/clients/c1.png', name: 'Doitwise' },
  { src: '/clients/c2.png', name: 'CogniSoft' },
  { src: '/clients/c3.png', name: 'Muthoot Finance' },
  { src: '/clients/c4.png', name: 'Paymentology' },
  { src: '/clients/c5.png', name: 'Katalyst' },
  { src: '/clients/c6.jpg', name: 'Expert Choice' },
  { src: '/clients/c7.png', name: 'Danet Technology' },
  { src: '/clients/c8.png', name: 'Joyway' },
  { src: '/clients/c9.png', name: 'MedTrainer' },
  { src: '/clients/c10.png', name: 'Comfort Zone' },
  { src: '/clients/c11.jpg', name: 'Tech Group' },
  { src: '/clients/c12.png', name: 'Coeur Business Group' },
  { src: '/clients/c13.png', name: 'Topland Communications' },
  { src: '/clients/c14.jpg', name: 'MRC Mediacorp' },
  { src: '/clients/c15.png', name: 'Auscomp Excellence' },
  { src: '/clients/c16.png', name: 'Fuel Startup' },
  { src: '/clients/c17.png', name: 'Zero1Zero' },
  { src: '/clients/c18.png', name: 'V&D Capital' },
  { src: '/clients/c19.png', name: 'WhiteMedia' },
  { src: '/clients/c20.png', name: 'Panhandle Information Technology' },
  { src: '/clients/c21.webp', name: 'Decisive BI' },
  { src: '/clients/c22.png', name: 'Universal Health Services' },
  { src: '/clients/c23.png', name: 'NCPL' },
  { src: '/clients/c24.jpg', name: 'Captivix' },
  { src: '/clients/c25.png', name: 'Tech Trends' },
  { src: '/clients/c26.png', name: 'SPN Networks' },
  { src: '/clients/c27.png', name: 'Fourth Quadrant Labs' },
  { src: '/clients/c28.jpg', name: 'IQVIA' },
];

export default function TrustedCompanies() {
  return (
    <section className="py-20 md:py-32 bg-white relative overflow-hidden">
      {/* Top Premium Curved Divider */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none z-10 -translate-y-[1px]">
        <svg className="relative block w-full h-[40px] sm:h-[70px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,0 C300,90 900,90 1200,0 L1200,0 L0,0 Z" fill="#F5F0E8"></path>
        </svg>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="text-center mb-12 sm:mb-16">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#7A1F5C]/10 text-[#7A1F5C] text-[11px] font-semibold uppercase tracking-widest mb-4">
            OUR TRUSTED PARTNERS
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-[#1A1A1A] mb-4 tracking-tight">
            Trusted by Industry Leaders
          </h2>
          <p className="text-[#666] max-w-3xl mx-auto text-base md:text-lg leading-relaxed font-normal">
            We partner with ambitious companies across global <InlineLink href="/industries/it-technology">technology</InlineLink>, <InlineLink href="/industries/banking-finance">finance</InlineLink>, <InlineLink href="/industries/healthcare-life-sciences">healthcare</InlineLink>, and <InlineLink href="/industries/engineering-infrastructure">engineering</InlineLink> sectors to deliver high-impact <InlineLink href="/services">workforce solutions</InlineLink>.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6 pt-10 border-t border-[#F0F0F0]">
          {CLIENT_LOGOS.map((client, idx) => (
            <motion.div
              key={client.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (idx % 10) * 0.04 }}
              className="bg-white h-[90px] sm:h-[100px] flex items-center justify-center rounded-xl p-4 sm:p-5 border border-[#F0F0F0] hover:shadow-xl hover:shadow-[#7A1F5C]/5 hover:border-[#7A1F5C]/40 hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="relative w-full h-full">
                <Image 
                  src={client.src} 
                  alt={`${client.name} logo`} 
                  fill 
                  unoptimized
                  className="object-contain group-hover:scale-105 transition-transform duration-500" 
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Premium Curved Divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none z-10 translate-y-[1px]">
        <svg className="relative block w-full h-[40px] sm:h-[70px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,120 C300,30 900,30 1200,120 L1200,120 L0,120 Z" fill="#F5F0E8"></path>
        </svg>
      </div>
    </section>
  );
}
