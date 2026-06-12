import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/vendors', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });
export interface Vendor { id: string; name: string; contactPerson?: string; phone?: string; email?: string; address?: string; gstNumber?: string; }
export const vendorApi = createApi({ reducerPath: 'vendorApi', baseQuery: bq, tagTypes: ['Vendor'],
  endpoints: (b) => ({
    getVendors: b.query<{ success: boolean; data: Vendor[] }, void>({ query: () => '/', providesTags: ['Vendor'] }),
    createVendor: b.mutation<{ success: boolean; data: Vendor }, Partial<Vendor>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Vendor'] }),
    updateVendor: b.mutation<{ success: boolean; data: Vendor }, { id: string } & Partial<Vendor>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Vendor'] }),
    deleteVendor: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Vendor'] }),
  }),
});
export const { useGetVendorsQuery, useCreateVendorMutation, useUpdateVendorMutation, useDeleteVendorMutation } = vendorApi;
