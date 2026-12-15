import { Schema, model, Document, Types } from 'mongoose';

export type VehicleType = 'MINI' | 'SEDAN' | 'SUV' | 'PREMIUM';

export interface IVehicle extends Document {
  driver: Types.ObjectId;
  type: VehicleType;
  model: string;
  number: string;
  capacity: number;
  isActive: boolean;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', required: true },
    type: { type: String, enum: ['MINI', 'SEDAN', 'SUV', 'PREMIUM'], required: true },
    model: { type: String, required: true },
    number: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Vehicle = model<IVehicle>('Vehicle', vehicleSchema);