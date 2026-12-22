// Text helpers shared by the Editorial V2 covers.

// Trimmed value, or the placeholder shown while the field is empty.
export const val = (v, fallback) => (typeof v === 'string' && v.trim() ? v.trim() : fallback);

// Pick a font size from [maxLength, size] steps; the last step is the default.
export const fitSize = (text, steps) => {
  for (const [max, size] of steps) if (text.length <= max) return size;
  return steps[steps.length - 1][1];
};
