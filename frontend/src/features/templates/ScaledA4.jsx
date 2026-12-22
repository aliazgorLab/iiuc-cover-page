import React, { useLayoutEffect, useRef, useState } from 'react';

// Cover components render at true print size: 210mm × 296mm.
const PAGE_W = 793.7;
const PAGE_H = 1118.7;

/**
 * Renders a full-size A4 cover scaled to whatever width its container has.
 * Keeps the real layout intact instead of re-drawing a thumbnail.
 */
export const ScaledA4 = ({ children, className = '' }) => {
  const ref = useRef(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => setScale(node.clientWidth / PAGE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`relative w-full overflow-hidden bg-white ${className}`}
      style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}
      aria-hidden="true"
    >
      {scale > 0 && (
        <div
          className="absolute top-0 left-0 pointer-events-none select-none"
          style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export default ScaledA4;
