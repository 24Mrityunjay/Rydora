import { Schema, model, Document, Types } from 'mongoose';

export interface IRating extends Document {
  ride: Types.ObjectId;
  customer: Types.ObjectId;
  driver: Types.ObjectId;
  rating: number;
  review?: string;
  createdAt: Date;
}

const ratingSchema = new Schema<IRating>(
  {
    ride: { type: Schema.Types.ObjectId, ref: 'Ride', required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

ratingSchema.index({ driver: 1, createdAt: -1 });

export const Rating = model<IRating>('Rating', ratingSchema);