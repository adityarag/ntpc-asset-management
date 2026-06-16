import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = (path: string) => fetchBaseQuery({ baseUrl: `http://localhost:5000/api/${path}`, prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface NetworkDevice { id: string; componentType: string; companyMake?: string; modelNumber?: string; serialNumber: string; poNumber?: string; poDate?: string; warrantyStart?: string; warrantyEnd?: string; installationDate?: string; assetNumber?: string; ipAddress?: string; location?: string; subLocation?: string; status: string; remarks?: string; }
export const networkApi = createApi({ reducerPath: 'networkApi', baseQuery: bq('network'), tagTypes: ['Network'],
  endpoints: (b) => ({
    getNetworkDevices: b.query<{ success: boolean; data: NetworkDevice[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Network'] }),
    createNetworkDevice: b.mutation<{ success: boolean; data: NetworkDevice }, Partial<NetworkDevice>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Network'] }),
    updateNetworkDevice: b.mutation<{ success: boolean; data: NetworkDevice }, { id: string } & Partial<NetworkDevice>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Network'] }),
    deleteNetworkDevice: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Network'] }),
    importNetworkDevices: b.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['Network'] }),
  }),
});
export const { useGetNetworkDevicesQuery, useCreateNetworkDeviceMutation, useUpdateNetworkDeviceMutation, useDeleteNetworkDeviceMutation, useImportNetworkDevicesMutation } = networkApi;
