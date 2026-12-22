import React, { useEffect, useState } from 'react';
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { toast as reactToastifyToast } from 'react-toastify';
import { toastStore } from './toastStore';

/**
 * Route react-toastify's global `toast` (used across the app) to our own
 * store, so every message appears in the top-centre status pill.
 */
if (typeof window !== 'undefined' && reactToastifyToast) {
  const route = (type, storeType) => {
    reactToastifyToast[type] = (msg, options) => toastStore.addToast(storeType, msg, null, options);
  };
  route('success', 'success');
  route('error', 'error');
  route('info', 'info');
  route('warn', 'warning');
  route('warning', 'warning');
  route('loading', 'loading');
  reactToastifyToast.dismiss = (id) => toastStore.dismiss(id);
}

const TONE = {
  success: 'bg-[#22c55e]',
  error: 'bg-[#f43f5e]',
  warning: 'bg-[#f59e0b]',
  info: 'bg-white/15',
  loading: 'bg-transparent',
};

const draw = (reduced, delay = 0.12) =>
  reduced
    ? { initial: false }
    : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.35, delay, ease: 'easeOut' } };

const StatusIcon = ({ type, reduced }) => {
  if (type === 'loading') {
    return <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden="true" />;
  }
  return (
    <span className={`grid h-[22px] w-[22px] place-items-center rounded-full ${TONE[type] || TONE.info}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {type === 'success' && <Motion.path d="M5 12.5l4.5 4.5L19 7.5" {...draw(reduced)} />}
        {type === 'error' && (
          <>
            <Motion.path d="M7 7l10 10" {...draw(reduced)} />
            <Motion.path d="M17 7L7 17" {...draw(reduced, 0.22)} />
          </>
        )}
        {(type === 'warning' || type === 'info') && (
          <>
            <Motion.path d={type === 'warning' ? 'M12 6.5v7' : 'M12 11v6.5'} {...draw(reduced)} />
            <circle cx="12" cy={type === 'warning' ? 17.5 : 7} r="0.6" fill="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
};

export const ToastProvider = () => {
  const [toasts, setToasts] = useState([]);
  const reduced = useReducedMotion();

  useEffect(() => toastStore.subscribe(setToasts), []);

  const t = toasts[0];

  const enter = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: -26, scale: 0.55 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -18, scale: 0.7, transition: { duration: 0.18, ease: 'easeIn' } },
      };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] flex justify-center px-4"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {t && (
          <Motion.div
            key={t.id}
            {...enter}
            transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.8 }}
            style={{ originY: 0 }}
            drag={reduced ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.6, bottom: 0.05 }}
            onDragEnd={(_, info) => { if (info.offset.y < -18) toastStore.dismiss(t.id); }}
            className="pointer-events-auto"
          >
            <Motion.button
              type="button"
              layout={!reduced}
              transition={{ type: 'spring', stiffness: 480, damping: 36 }}
              onClick={() => t.type !== 'loading' && toastStore.dismiss(t.id)}
              aria-label={t.type === 'loading' ? undefined : `${t.title}. Dismiss`}
              className={`flex min-h-[40px] max-w-[min(92vw,380px)] cursor-default items-center gap-2.5 bg-[#0c0c14] py-2 pr-4 pl-2.5 text-left text-white shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] ring-1 ring-white/10 ${
                t.description ? 'rounded-[22px]' : 'rounded-full'
              }`}
            >
              <Motion.span layout="position" className="grid h-[22px] w-[22px] shrink-0 place-items-center">
                <StatusIcon key={t.type} type={t.type} reduced={reduced} />
              </Motion.span>
              <Motion.span
                key={t.title + (t.description || '')}
                layout="position"
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="min-w-0"
              >
                <span className="line-clamp-2 block text-[13px] leading-snug font-semibold tracking-[-0.005em]">{t.title}</span>
                {t.description && (
                  <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-white/60">{t.description}</span>
                )}
              </Motion.span>
            </Motion.button>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ToastProvider;
