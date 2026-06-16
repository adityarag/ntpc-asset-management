import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

const bq = (path: string) => fetchBaseQuery({ baseUrl: `http://localhost:5000/api/${path}`, prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface Printer { id: string; printerType: string; make?: string; modelNumber?: string; serialNumber: string; poNumber?: string; poDate?: string; warrantyStart?: string; warrantyEnd?: string; installationDate?: string; assetNumber?: string; ipAddress?: string; location?: string; subLocation?: string; status: string; remarks?: string; }
export const printerApi = createApi({ reducerPath: 'printerApi', baseQuery: bq('printers'), tagTypes: ['Printer'],
  endpoints: (b) => ({
    getPrinters: b.query<{ success: boolean; data: Printer[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Printer'] }),
    createPrinter: b.mutation<{ success: boolean; data: Printer }, Partial<Printer>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Printer'] }),
    updatePrinter: b.mutation<{ success: boolean; data: Printer }, { id: string } & Partial<Printer>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Printer'] }),
    deletePrinter: b.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Printer'] }),
    importPrinters: b.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['Printer'] }),
  }),
});
export const { useGetPrintersQuery, useCreatePrinterMutation, useUpdatePrinterMutation, useDeletePrinterMutation, useImportPrintersMutation } = printerApi;
