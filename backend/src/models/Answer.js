import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    questionKey: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    grade: { type: Number, min: 1, max: 5, default: null },
    rate: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true },
);

answerSchema.index({ userId: 1, questionKey: 1 }, { unique: true });

export const Answer = mongoose.model('Answer', answerSchema);
