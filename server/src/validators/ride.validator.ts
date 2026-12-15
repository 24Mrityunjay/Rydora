import { z } from 'zod';

const locationSchema = z.object({
  address: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
});

export const createRideSchema = z.object({
  vehicleType: z.enum(['MINI', 'SEDAN', 'SUV', 'PREMIUM']),
  pickup: locationSchema,
  destination: locationSchema,
  distanceKm: z.number().positive(),
  durationMin: z.number().positive(),
});

export const cancelRideSchema = z.object({
  reason: z.string().min(1).max(300).optional(),
});

export type CreateRideInput = z.infer<typeof createRideSchema>;

export const previewFareSchema = z.object({
  vehicleType: z.enum(['MINI', 'SEDAN', 'SUV', 'PREMIUM']),
  distanceKm: z.number().positive(),
  durationMin: z.number().positive(),
  // rating: z.number().int().min(1).max(5),
  // review: z.string().trim().max(500).optional(),
});

export const rateRideSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().max(500).optional(),
});