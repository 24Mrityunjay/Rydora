import { Schema, model, Document } from 'mongoose';

export type VehicleType = 'MINI' | 'SEDAN' | 'SUV' | 'PREMIUM';

export interface IFareConfig extends Document {
  vehicleType: VehicleType;
  baseFare: number;
  perKm: number;
  perMinute: number;
  surgeMultiplier: number;
  isActive: boolean;
}

const fareConfigSchema = new Schema<IFareConfig>(
  {
    vehicleType: { type: String, enum: ['MINI', 'SEDAN', 'SUV', 'PREMIUM'], required: true, unique: true },
    baseFare: { type: Number, required: true },
    perKm: { type: Number, required: true },
    perMinute: { type: Number, required: true },
    surgeMultiplier: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FareConfig = model<IFareConfig>('FareConfig', fareConfigSchema);