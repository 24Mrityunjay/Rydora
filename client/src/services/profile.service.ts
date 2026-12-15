import { api } from './api';

export interface SavedLocation {
  label: string;
  address: string;
  lat: number;
  lng: number;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  savedLocations?: SavedLocation[];
}

export async function getProfile() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function updateProfile(input: UpdateProfileInput) {
  const { data } = await api.patch('/auth/profile', input);
  return data.data.user;
}