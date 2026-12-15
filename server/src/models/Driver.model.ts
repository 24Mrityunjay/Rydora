import { Schema, model, Document, Types } from 'mongoose';

export type DriverStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type DriverAvailability = 'ONLINE' | 'OFFLINE';

export interface IDriver extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  status: DriverStatus;
  availability: DriverAvailability;
  vehicle?: Types.ObjectId;
  documents: {
    type: string; // 'LICENSE' | 'RC' | 'INSURANCE' etc
    url: string;
    verified: boolean;
  }[];
  currentLocation?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  rating: number;
  totalRides: number;
  createdAt: Date;
  updatedAt: Date;
  ratingCount: number;
}

const driverSchema = new Schema<IDriver>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    status: { type: String, enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'], default: 'PENDING_APPROVAL' },
    availability: { type: String, enum: ['ONLINE', 'OFFLINE'], default: 'OFFLINE' },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    documents: [
      {
        type: { type: String, required: true },
        url: { type: String, required: true },
        verified: { type: Boolean, default: false },
      },
    ],
    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    rating: { type: Number, default: 5 },
    totalRides: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

driverSchema.index({ currentLocation: '2dsphere' });

export const Driver = model<IDriver>('Driver', driverSchema);