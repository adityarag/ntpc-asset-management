import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
const bq = fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/reports', prepareHeaders: (h, { getState }) => { const t = (getState() as RootState).auth.token; if (t) h.set('Authorization', `Bearer ${t}`); return h; } });
export const reportApi = createApi({ reducerPath: 'reportApi', baseQuery: bq, tagTypes: ['Report'], endpoints: () => ({}) });
