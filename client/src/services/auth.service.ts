import { api, setAccessToken } from './api';
import { saveRefreshToken, clearRefreshToken } from '../utils/tokenStorage';

interface AuthResponse {
  user: { id: string; name: string; email: string; role: string };
  accessToken: string;
  refreshToken: string;
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  const { data } = await api.post<{ data: AuthResponse }>('/auth/register', input);
  setAccessToken(data.data.accessToken);
  await saveRefreshToken(data.data.refreshToken);
  return data.data.user;
}

export async function loginUser(input: { email: string; password: string }) {
  const { data } = await api.post<{ data: AuthResponse }>('/auth/login', input);
  setAccessToken(data.data.accessToken);
  await saveRefreshToken(data.data.refreshToken);
  return data.data.user;
}

export async function logoutUser() {
  setAccessToken(null);
  await clearRefreshToken();
}