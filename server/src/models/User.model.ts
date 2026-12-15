import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  savedLocations: {
    label: string;
    address: string;
    lat: number;
    lng: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'], default: 'CUSTOMER' },
    isActive: { type: Boolean, default: true },
    savedLocations: [
      {
        label: String,
        address: String,
        lat: Number,
        lng: Number,
      },
    ],
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);