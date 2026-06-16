import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = (path: string) => fetchBaseQuery({ baseUrl: `http://localhost:5000/api/${path}`, prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface UpsDevice { id: string; upsRating?: string; make?: string; modelNumber?: string; serialNumber: string; assetNumber?: string; status: string; location?: string; }
export const upsApi = createApi({ reducerPath: 'upsApi', baseQuery: bq('ups'), tagTypes: ['UPS'],
  endpoints: (b) => ({
    getUpsDevices: b.query<{ success: boolean; data: UpsDevice[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['UPS'] }),
    createUpsDevice: b.mutation<{ success: boolean; data: UpsDevice }, Partial<UpsDevice>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['UPS'] }),
    updateUpsDevice: b.mutation<{ success: boolean; data: UpsDevice }, { id: string } & Partial<UpsDevice>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['UPS'] }),
    deleteUpsDevice: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['UPS'] }),
    importUpsDevices: b.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['UPS'] }),
  }),
});
export const { useGetUpsDevicesQuery, useCreateUpsDeviceMutation, useUpdateUpsDeviceMutation, useDeleteUpsDeviceMutation, useImportUpsDevicesMutation } = upsApi;
