import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/issues', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface IssueRecord {
  id: string; employeeId: string; assetType: string; issueDate: string; returnDate?: string | null;
  status: string; accessories?: string; remarks?: string; location?: string; subLocation?: string;
  employee?: { name: string; employeeId: string };
  computer?: { serialNumber: string; assetNumber?: string; cpuMake?: string };
  printer?: { serialNumber: string; assetNumber?: string; make?: string };
  networkDevice?: { serialNumber: string; assetNumber?: string; companyMake?: string };
  upsDevice?: { serialNumber: string; assetNumber?: string; make?: string };
  cctvDevice?: { serialNumber: string; assetNumber?: string; make?: string };
  otherComponent?: { serialNumber: string; assetNumber?: string; itemName?: string };
  }
export const issueApi = createApi({ reducerPath: 'issueApi', baseQuery: bq, tagTypes: ['Issue'],
  endpoints: (b) => ({
    getIssues: b.query<{ success: boolean; data: IssueRecord[]; meta: { total: number } }, Record<string, unknown>>({ query: (p) => ({ url: '/', params: p }), providesTags: ['Issue'] }),
    getIssueHistory: b.query<{ success: boolean; data: unknown[] }, { assetType: string; assetId: string }>({ query: ({ assetType, assetId }) => `/history/${assetType}/${assetId}`, providesTags: ['Issue'] }),
    issueAsset: b.mutation<{ success: boolean }, unknown>({ query: (body) => ({ url: '/issue', method: 'POST', body }), invalidatesTags: ['Issue'] }),
    returnAsset: b.mutation<{ success: boolean }, unknown>({ query: (body) => ({ url: '/return', method: 'POST', body }), invalidatesTags: ['Issue'] }),
    transferAsset: b.mutation<{ success: boolean }, unknown>({ query: (body) => ({ url: '/transfer', method: 'POST', body }), invalidatesTags: ['Issue'] }),
    updateAssignment: b.mutation<{ success: boolean }, { id: string } & Partial<IssueRecord>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Issue'] }),
  }),
});
export const { useGetIssuesQuery, useGetIssueHistoryQuery, useIssueAssetMutation, useReturnAssetMutation, useTransferAssetMutation, useUpdateAssignmentMutation } = issueApi;
