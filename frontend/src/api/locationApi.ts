import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:5000/api/locations',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

export interface Location { id: string; name: string; description?: string; isActive: boolean; subLocations?: SubLocation[]; }
export interface SubLocation { id: string; name: string; locationId: string; description?: string; isActive: boolean; }

export const locationApi = createApi({
  reducerPath: 'locationApi',
  baseQuery,
  tagTypes: ['Location', 'SubLocation'],
  endpoints: (builder) => ({
    getLocations: builder.query<{ success: boolean; data: Location[] }, void>({ query: () => '/', providesTags: ['Location'] }),
    createLocation: builder.mutation<{ success: boolean; data: Location }, Partial<Location>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Location'] }),
    updateLocation: builder.mutation<{ success: boolean; data: Location }, { id: string } & Partial<Location>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Location'] }),
    deleteLocation: builder.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Location'] }),
    getSubLocations: builder.query<{ success: boolean; data: SubLocation[] }, string>({ query: (locationId) => `/${locationId}/sublocations`, providesTags: ['SubLocation'] }),
    createSubLocation: builder.mutation<{ success: boolean; data: SubLocation }, { locationId: string; name: string; description?: string }>({ query: ({ locationId, ...body }) => ({ url: `/${locationId}/sublocations`, method: 'POST', body }), invalidatesTags: ['Location', 'SubLocation'] }),
    updateSubLocation: builder.mutation<{ success: boolean; data: SubLocation }, { id: string } & Partial<SubLocation>>({ query: ({ id, ...body }) => ({ url: `/sublocations/${id}`, method: 'PUT', body }), invalidatesTags: ['SubLocation', 'Location'] }),
    deleteSubLocation: builder.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/sublocations/${id}`, method: 'DELETE' }), invalidatesTags: ['SubLocation', 'Location'] }),
  }),
});

export const {
  useGetLocationsQuery, useCreateLocationMutation, useUpdateLocationMutation, useDeleteLocationMutation,
  useGetSubLocationsQuery, useCreateSubLocationMutation, useUpdateSubLocationMutation, useDeleteSubLocationMutation,
} = locationApi;
