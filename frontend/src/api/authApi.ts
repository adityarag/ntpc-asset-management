import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

interface LoginRequest { username: string; password: string; }
interface LoginResponse { success: boolean; data: { token: string; user: { id: string; username: string; fullName: string; role: string } }; }

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api/auth',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({ query: (body) => ({ url: '/login', method: 'POST', body }) }),
    logout: builder.mutation<void, void>({ query: () => ({ url: '/logout', method: 'POST' }) }),
    getMe: builder.query<{ success: boolean; data: { id: string; username: string; fullName: string; role: string; lastLoginAt: string } }, void>({ query: () => '/me' }),
  }),
});

export const { useLoginMutation, useLogoutMutation, useGetMeQuery } = authApi;
