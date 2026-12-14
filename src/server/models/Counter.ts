import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * One document per reference prefix, incremented atomically.
 *
 * Counting existing records and adding one would hand two simultaneous
 * submissions the same reference; `$inc` inside findOneAndUpdate cannot.
 */
const counterSchema = new Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
  },
  { versionKey: false },
);

export type CounterDoc = InferSchemaType<typeof counterSchema>;

export const Counter: Model<CounterDoc> =
  (models.Counter as Model<CounterDoc>) || model<CounterDoc>('Counter', counterSchema);
