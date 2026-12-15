import { api } from './api';

export interface LocationInput {
  address: string;
  lat: number;
  lng: number;
}

export interface CreateRideInput {
  vehicleType: 'MINI' | 'SEDAN' | 'SUV' | 'PREMIUM';
  pickup: LocationInput;
  destination: LocationInput;
  distanceKm: number;
  durationMin: number;
}

export interface RideHistoryParams {
  page?: number;
  limit?: number;
}

export async function previewFare(input: {
  vehicleType: string;
  distanceKm: number;
  durationMin: number;
}) {
  const { data } = await api.post('/rides/estimate', input);
  return data.data.fareEstimate as number;
}

export async function createRide(input: CreateRideInput) {
  const { data } = await api.post('/rides', input);
  return data.data.ride;
}

export async function getRide(rideId: string) {
  const { data } = await api.get(`/rides/${rideId}`);
  return data.data.ride;
}

export async function cancelRide(rideId: string, reason?: string) {
  const { data } = await api.patch(`/rides/${rideId}/cancel`, { reason });
  return data.data.ride;
}

export async function getRideHistory({ page = 1, limit = 10 }: RideHistoryParams = {}) {
  const { data } = await api.get('/rides/history', { params: { page, limit } });
  return data.data as { rides: any[]; pagination: { page: number; limit: number; total: number; pages: number } };
}

export async function rateRide(rideId: string, input: { rating: number; review?: string }) {
  const { data } = await api.post(`/rides/${rideId}/rating`, input);
  return data.data.rating;
}