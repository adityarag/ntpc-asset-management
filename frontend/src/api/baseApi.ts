import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'Location', 'Employee', 'Computer', 'Printer', 'Network',
    'UPS', 'CCTV', 'Other', 'Issue', 'Stock', 'Sundry',
    'Report', 'AssetReport', 'Vendor',
  ],
  endpoints: () => ({}),
});
