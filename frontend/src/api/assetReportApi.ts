import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/asset-report', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });

export interface AssetSummaryRow { assetType: string; total: number; issued: number; available: number; }
export interface AssetSummary { summary: AssetSummaryRow[]; grandTotal: { total: number; issued: number; available: number }; employeeTotal: number; }

export const assetReportApi = createApi({ reducerPath: 'assetReportApi', baseQuery: bq, tagTypes: ['AssetReport'],
  endpoints: (b) => ({
    getAssetSummary: b.query<{ success: boolean; data: AssetSummary }, void>({ query: () => '/summary', providesTags: ['AssetReport'] }),
  }),
});
export const { useGetAssetSummaryQuery } = assetReportApi;
