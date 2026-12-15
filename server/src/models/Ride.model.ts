import { Schema, model, Document, Types } from 'mongoose';

export type RideStatus =
  | 'REQUESTED'
  | 'SEARCHING_DRIVER'
  | 'DRIVER_ASSIGNED'
  | 'DRIVER_ACCEPTED'
  | 'DRIVER_ARRIVING'
  | 'DRIVER_ARRIVED'
  | 'RIDE_STARTED'
  | 'RIDE_COMPLETED'
  | 'CANCELLED';

interface ILocationPoint {
  address: string;
  lat: number;
  lng: number;
}

export interface IRide extends Document {
  customer: Types.ObjectId;
  driver?: Types.ObjectId;
  vehicleType: string;
  pickup: ILocationPoint;
  destination: ILocationPoint;
  distanceKm: number;
  durationMin: number;
  fareEstimate: number;
  fareFinal?: number;
  status: RideStatus;
  cancelledBy?: 'CUSTOMER' | 'DRIVER' | 'ADMIN';
  cancelReason?: string;
  payment?: Types.ObjectId;
  rating?: Types.ObjectId;
  requestedAt: Date;
  acceptedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
}

const rideSchema = new Schema<IRide>(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver' },
    vehicleType: { type: String, enum: ['MINI', 'SEDAN', 'SUV', 'PREMIUM'], required: true },
    pickup: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    destination: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    distanceKm: { type: Number, required: true },
    durationMin: { type: Number, required: true },
    fareEstimate: { type: Number, required: true },
    fareFinal: { type: Number },
    status: {
      type: String,
      enum: [
        'REQUESTED', 'SEARCHING_DRIVER', 'DRIVER_ASSIGNED', 'DRIVER_ACCEPTED',
        'DRIVER_ARRIVING', 'DRIVER_ARRIVED', 'RIDE_STARTED', 'RIDE_COMPLETED', 'CANCELLED',
      ],
      default: 'REQUESTED',
    },
    cancelledBy: { type: String, enum: ['CUSTOMER', 'DRIVER', 'ADMIN'] },
    cancelReason: String,
    payment: { type: Schema.Types.ObjectId, ref: 'Payment' },
    rating: { type: Schema.Types.ObjectId, ref: 'Rating' },
    requestedAt: { type: Date, default: Date.now },
    acceptedAt: Date,
    startedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

rideSchema.index({ customer: 1, createdAt: -1 });
rideSchema.index({ driver: 1, createdAt: -1 });
rideSchema.index({ status: 1 });

export const Ride = model<IRide>('Ride', rideSchema);