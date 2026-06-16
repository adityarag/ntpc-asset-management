import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = (path: string) => fetchBaseQuery({ baseUrl: `http://localhost:5000/api/${path}`, prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface OtherComponent { id: string; itemName: string; companyMake?: string; modelNumber?: string; serialNumber: string; assetNumber?: string; status: string; location?: string; }
export const otherApi = createApi({ reducerPath: 'otherApi', baseQuery: bq('other'), tagTypes: ['Other'],
  endpoints: (b) => ({
    getOtherComponents: b.query<{ success: boolean; data: OtherComponent[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Other'] }),
    createOtherComponent: b.mutation<{ success: boolean; data: OtherComponent }, Partial<OtherComponent>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Other'] }),
    updateOtherComponent: b.mutation<{ success: boolean; data: OtherComponent }, { id: string } & Partial<OtherComponent>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Other'] }),
    deleteOtherComponent: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Other'] }),
    importOtherComponents: b.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['Other'] }),
  }),
});
export const { useGetOtherComponentsQuery, useCreateOtherComponentMutation, useUpdateOtherComponentMutation, useDeleteOtherComponentMutation, useImportOtherComponentsMutation } = otherApi;
