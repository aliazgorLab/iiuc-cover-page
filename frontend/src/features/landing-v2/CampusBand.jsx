import React, { useEffect, useRef } from 'react';
import campus from '../../Image/hero.png';
import { useInView, usePrefersReducedMotion } from './useInView';

export const CampusBand = () => {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const imgRef = useRef(null);
  const [copyRef, copyIn] = useInView({ threshold: 0.3 });

  // Gentle parallax: the photo drifts at ~12% of scroll speed.
  useEffect(() => {
    if (reduced) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      const img = imgRef.current;
      if (!section || !img) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = `translate3d(0, ${(progress * -12).toFixed(2)}%, 0) scale(1.18)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} className="lv2-parallax relative h-[440px] sm:h-[520px] overflow-hidden bg-[#1a1a50]">
      <img
        ref={imgRef}
        src={campus}
        alt="Aerial view of the IIUC campus at Kumira, Chattogram"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scale(1.18)' }}
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a50] via-[#1a1a50]/55 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a50]/70 via-transparent to-transparent" />

      <div ref={copyRef} className={`relative h-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 flex items-end pb-14 sm:pb-16 ${copyIn ? 'is-in' : ''}`}>
        <div className="max-w-2xl">
          <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#F3CF45]">
            Kumira, Chattogram
          </div>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-white text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em]" style={{ '--d': '100ms' }}>
            Made around the way IIUC hands in work.
          </h2>
          <p className="lv2-reveal mt-5 text-slate-200 text-base sm:text-lg leading-relaxed max-w-xl" style={{ '--d': '200ms' }}>
            The crest, the trilingual name plate, the campus border — every cover follows the
            university&rsquo;s own layout, so the page on top of your work looks like it belongs.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CampusBand;
