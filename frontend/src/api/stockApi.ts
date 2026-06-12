import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/stock', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface StockEntry { id: string; description: string; vendorName?: string; quantity: number; rate: number; amount: number; totalAmount: number; billNumber?: string; billDate?: string; remarks?: string; }
export const stockApi = createApi({ reducerPath: 'stockApi', baseQuery: bq, tagTypes: ['Stock'],
  endpoints: (b) => ({
    getStockEntries: b.query<{ success: boolean; data: StockEntry[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Stock'] }),
    createStockEntry: b.mutation<{ success: boolean; data: StockEntry }, Partial<StockEntry>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Stock'] }),
    updateStockEntry: b.mutation<{ success: boolean; data: StockEntry }, { id: string } & Partial<StockEntry>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Stock'] }),
    deleteStockEntry: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Stock'] }),
  }),
});
export const { useGetStockEntriesQuery, useCreateStockEntryMutation, useUpdateStockEntryMutation, useDeleteStockEntryMutation } = stockApi;
