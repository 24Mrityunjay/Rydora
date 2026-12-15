  import axios from 'axios';
  import * as SecureStore from 'expo-secure-store';
import { clearRefreshToken } from '../utils/tokenStorage';

  const API_URL = process.env.EXPO_PUBLIC_API_URL2 || 'http://192.168.0.102:5000/api';

  export const api = axios.create({
    baseURL: API_URL,
  });

  let accessToken: string | null = null;

  export function setAccessToken(token: string | null) {
    accessToken = token;
  }

export async function loadStoredRefreshFlow() {
  try {
    const refreshToken = await SecureStore.getItemAsync('refreshToken');

    if (!refreshToken) {
      return null;
    }

    const { data } = await axios.post(
      `${API_URL}/auth/refresh-mobile`,
      { refreshToken }
    );

    setAccessToken(data.data.accessToken);

    return data.data;
  } catch (error) {
    await SecureStore.deleteItemAsync('refreshToken');
    setAccessToken(null);
    await clearRefreshToken();
    onAuthFailure?.();
    return null;
  }
}

  api.interceptors.request.use((config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;
        try {
          const refreshToken = await SecureStore.getItemAsync('refreshToken');
          if (!refreshToken) throw new Error('No refresh token');

          const { data } = await axios.post(`${API_URL}/auth/refresh-mobile`, { refreshToken });
          setAccessToken(data.data.accessToken);
          original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(original);
        } catch {
          await SecureStore.deleteItemAsync('refreshToken');
          setAccessToken(null);
          await clearRefreshToken();
          onAuthFailure?.();
          return null;
        }
      }
      return Promise.reject(error);
    }
  );

let onAuthFailure: (() => void) | null = null;

export function setAuthFailureHandler(handler: () => void) {
  onAuthFailure = handler;
}