import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import '../features/landing-v2/landing-v2.css';
import { useInView } from '../features/landing-v2/useInView';
import TemplateGallery from '../features/templates/TemplateGallery';

const TemplatesPage = () => {
  const [ref, inView] = useInView({ threshold: 0.1 });

  return (
    <div className="lv2 w-full bg-white">
      <section ref={ref} className={`lv2-paper border-b border-slate-200 ${inView ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-14 lg:pt-40 lg:pb-20 grid lg:grid-cols-[1.3fr_1fr] gap-10 items-end">
          <div>
            <div className="lv2-reveal flex items-center gap-3">
              <span className="h-px w-10 bg-[#006A4E]" />
              <span className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">Templates · A4 · 210 × 296 mm</span>
            </div>
            <h1 className="mt-7 font-display font-extrabold text-slate-900 text-[2.15rem] leading-[1.06] min-[400px]:text-[2.4rem] sm:text-6xl lg:text-[4.25rem] tracking-[-0.035em]">
              <span className="lv2-line-mask"><span style={{ '--d': '80ms' }}>Pick the page</span></span>
              <span className="lv2-line-mask">
                <span style={{ '--d': '170ms' }}>
                  your <span className="lv2-underline">course asks for.</span>
                </span>
              </span>
            </h1>
          </div>
          <div className="lv2-reveal lg:justify-self-end max-w-md" style={{ '--d': '320ms' }}>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Every preview below is the real cover, rendered exactly as it prints. Open one at full size, then fill it in.
            </p>
            <Link
              to="/create"
              className="lv2-link-arrow mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-[#006A4E] transition-colors"
            >
              Not sure? Start with an assignment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-6 pb-16 lg:pb-24">
        <TemplateGallery showHeader={false} />
      </section>
    </div>
  );
};

export default TemplatesPage;
