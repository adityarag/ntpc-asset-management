import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = (path: string) => fetchBaseQuery({ baseUrl: `http://localhost:5000/api/${path}`, prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface CctvDevice { id: string; cctvType: string; make?: string; modelNumber?: string; serialNumber: string; assetNumber?: string; status: string; location?: string; }
export const cctvApi = createApi({ reducerPath: 'cctvApi', baseQuery: bq('cctv'), tagTypes: ['CCTV'],
  endpoints: (b) => ({
    getCctvDevices: b.query<{ success: boolean; data: CctvDevice[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['CCTV'] }),
    createCctvDevice: b.mutation<{ success: boolean; data: CctvDevice }, Partial<CctvDevice>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['CCTV'] }),
    updateCctvDevice: b.mutation<{ success: boolean; data: CctvDevice }, { id: string } & Partial<CctvDevice>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['CCTV'] }),
    deleteCctvDevice: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['CCTV'] }),
    importCctvDevices: b.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['CCTV'] }),
  }),
});
export const { useGetCctvDevicesQuery, useCreateCctvDeviceMutation, useUpdateCctvDeviceMutation, useDeleteCctvDeviceMutation, useImportCctvDevicesMutation } = cctvApi;
