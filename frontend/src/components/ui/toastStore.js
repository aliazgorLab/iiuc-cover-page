/**
 * Toast store behind the top-centre status pill.
 *
 * One message is shown at a time: a new message replaces the current one,
 * and a message sent with the same id (e.g. "Preparing PDF" → "PDF downloaded")
 * updates the pill in place instead of popping a new one.
 */

const DEFAULT_MS = { success: 2600, info: 2600, warning: 3600, error: 4200, loading: 0 };

class ToastStore {
  constructor() {
    this.listeners = new Set();
    this.toasts = [];
    this.timers = new Map();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener([...this.toasts]));
  }

  addToast(type, titleOrMsg, description = null, options = {}) {
    // Support both toast(msg, options) and toast(msg, description, options).
    if (description && typeof description === 'object') {
      options = description;
      description = null;
    }
    options = options || {};

    let title = titleOrMsg;
    let desc = description;
    if (typeof titleOrMsg === 'object' && titleOrMsg !== null) {
      title = titleOrMsg.title || titleOrMsg.message || 'Notification';
      desc = titleOrMsg.description || null;
    }
    // The icon already says "done", so drop leading tick marks from older messages.
    title = String(title ?? '').replace(/^\s*[✓✔]\s*/, '').replace(/!+$/, '');

    const id = options.toastId || options.id || 'toast-' + Math.random().toString(36).slice(2, 11);
    const autoClose = typeof options.autoClose === 'number' ? options.autoClose : undefined;
    const duration = options.duration ?? autoClose ?? DEFAULT_MS[type] ?? 2600;

    this.toasts = [{ id, type, title, description: desc, duration, createdAt: Date.now() }];
    this.notify();

    clearTimeout(this.timers.get(id));
    if (duration > 0) {
      this.timers.set(id, setTimeout(() => this.dismiss(id), duration));
    }
    return id;
  }

  dismiss(id) {
    if (!id) {
      this.timers.forEach(clearTimeout);
      this.timers.clear();
      this.toasts = [];
    } else {
      clearTimeout(this.timers.get(id));
      this.timers.delete(id);
      this.toasts = this.toasts.filter((t) => t.id !== id);
    }
    this.notify();
  }
}

export const toastStore = new ToastStore();

export const toast = {
  success: (title, desc, opts) => toastStore.addToast('success', title, desc, opts),
  error: (title, desc, opts) => toastStore.addToast('error', title, desc, opts),
  warning: (title, desc, opts) => toastStore.addToast('warning', title, desc, opts),
  warn: (title, desc, opts) => toastStore.addToast('warning', title, desc, opts),
  info: (title, desc, opts) => toastStore.addToast('info', title, desc, opts),
  loading: (title, desc, opts) => toastStore.addToast('loading', title, desc, opts),
  dismiss: (id) => toastStore.dismiss(id),
};

export default toast;
