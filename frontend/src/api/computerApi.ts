import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

const makeBaseQuery = (path: string) => fetchBaseQuery({
  baseUrl: `http://localhost:5000/api/${path}`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

export interface Computer {
  id: string; computerType: string; cpuMake?: string; modelNumber?: string; serialNumber: string;
  poNumber?: string; poDate?: string; warrantyStart?: string; warrantyEnd?: string;
  installationDate?: string; assetNumber?: string; ipAddress?: string; hostName?: string;
  macAddress?: string; issueDate?: string; issuePurpose?: string;
  location?: string; subLocation?: string; remarks?: string; status: string;
  }

export const computerApi = createApi({
  reducerPath: 'computerApi',
  baseQuery: makeBaseQuery('computers'),
  tagTypes: ['Computer'],
  endpoints: (builder) => ({
    getComputers: builder.query<{ success: boolean; data: Computer[]; meta: { total: number } }, Record<string, unknown>>({ query: (params) => ({ url: '/', params }), providesTags: ['Computer'] }),
    getComputer: builder.query<{ success: boolean; data: Computer }, string>({ query: (id) => `/${id}`, providesTags: ['Computer'] }),
    createComputer: builder.mutation<{ success: boolean; data: Computer }, Partial<Computer>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Computer'] }),
    updateComputer: builder.mutation<{ success: boolean; data: Computer }, { id: string } & Partial<Computer>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Computer'] }),
    deleteComputer: builder.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Computer'] }),
    importComputers: builder.mutation<{ success: boolean; message: string; data: any }, FormData>({ query: (body) => ({ url: '/import', method: 'POST', body }), invalidatesTags: ['Computer'] }),
  }),
});

export const { useGetComputersQuery, useGetComputerQuery, useCreateComputerMutation, useUpdateComputerMutation, useDeleteComputerMutation, useImportComputersMutation } = computerApi;
