import mongoose from 'mongoose';

const classShareSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    type: {
      type: String,
      enum: ['assignment', 'labReport'],
      required: true,
    },
    design: {
      type: String,
      enum: ['v1', 'v2'],
      required: true,
    },
    fields: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

classShareSchema.index({ slug: 1 }, { unique: true });

export default mongoose.model('ClassShare', classShareSchema);
