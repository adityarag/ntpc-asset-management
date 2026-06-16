import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:5000/api/employees',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

export interface Employee {
  id: string; employeeId: string; name: string; designation?: string; contactNumber?: string;
  emailId?: string; raxNumber?: string; location?: string; subLocation?: string; remarks?: string;
  }

export interface EmployeeListResponse { success: boolean; data: Employee[]; meta: { total: number; page: number; limit: number }; }

export const employeeApi = createApi({
  reducerPath: 'employeeApi',
  baseQuery,
  tagTypes: ['Employee'],
  endpoints: (builder) => ({
    getEmployees: builder.query<EmployeeListResponse, { search?: string; location?: string; page?: number; limit?: number }>({
      query: (params) => ({ url: '/', params }), providesTags: ['Employee'],
    }),
    getEmployee: builder.query<{ success: boolean; data: Employee }, string>({ query: (id) => `/${id}`, providesTags: ['Employee'] }),
    createEmployee: builder.mutation<{ success: boolean; data: Employee }, Partial<Employee>>({ query: (body) => ({ url: '/', method: 'POST', body }), invalidatesTags: ['Employee'] }),
    updateEmployee: builder.mutation<{ success: boolean; data: Employee }, { id: string } & Partial<Employee>>({ query: ({ id, ...body }) => ({ url: `/${id}`, method: 'PUT', body }), invalidatesTags: ['Employee'] }),
    deleteEmployee: builder.mutation<{ success: boolean }, string>({ query: (id) => ({ url: `/${id}`, method: 'DELETE' }), invalidatesTags: ['Employee'] }),
    importEmployees: builder.mutation<{ success: boolean; message: string; data: any }, FormData>({
      query: (body) => ({ url: '/import', method: 'POST', body }),
      invalidatesTags: ['Employee'],
    }),
  }),
});

export const { useGetEmployeesQuery, useGetEmployeeQuery, useCreateEmployeeMutation, useUpdateEmployeeMutation, useDeleteEmployeeMutation, useImportEmployeesMutation } = employeeApi;
