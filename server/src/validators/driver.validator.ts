import { z } from 'zod';

export const updateLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

export const availabilitySchema = z.object({
  availability: z.enum(['ONLINE', 'OFFLINE']),
});

export const rejectRideSchema = z.object({
  reason: z.string().min(1).max(300).optional(),
});