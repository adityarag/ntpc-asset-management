import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/sundry', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface SundryPurchase { id: string; description: string; vendorName?: string; quantity: number; rate: number; amount: number; totalAmount: number; billNumber?: string; billDate?: string; category?: string; remarks?: string; }
export const sundryApi = createApi({ reducerPath: 'sundryApi', baseQuery: bq, tagTypes: ['Sundry'],
  endpoints: (b) => ({
    getSundryPurchases: b.query<{ success: boolean; data: SundryPurchase[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Sundry'] }),
    createSundryPurchase: b.mutation<{ success: boolean; data: SundryPurchase }, Partial<SundryPurchase>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Sundry'] }),
    updateSundryPurchase: b.mutation<{ success: boolean; data: SundryPurchase }, { id: string } & Partial<SundryPurchase>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Sundry'] }),
    deleteSundryPurchase: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Sundry'] }),
  }),
});
export const { useGetSundryPurchasesQuery, useCreateSundryPurchaseMutation, useUpdateSundryPurchaseMutation, useDeleteSundryPurchaseMutation } = sundryApi;
