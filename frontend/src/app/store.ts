import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from '../api/authApi';
import { employeeApi } from '../api/employeeApi';
import { computerApi } from '../api/computerApi';
import { printerApi } from '../api/printerApi';
import { networkApi } from '../api/networkApi';
import { upsApi } from '../api/upsApi';
import { cctvApi } from '../api/cctvApi';
import { otherApi } from '../api/otherApi';
import { issueApi } from '../api/issueApi';
import { stockApi } from '../api/stockApi';
import { sundryApi } from '../api/sundryApi';
import { reportApi } from '../api/reportApi';
import { assetReportApi } from '../api/assetReportApi';
import { vendorApi } from '../api/vendorApi';
import authReducer from './authSlice';

export const allApis = [
  authApi, employeeApi, computerApi, printerApi, networkApi, upsApi, cctvApi,
  otherApi, issueApi, stockApi, sundryApi, reportApi, assetReportApi, vendorApi
];

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [employeeApi.reducerPath]: employeeApi.reducer,
    [computerApi.reducerPath]: computerApi.reducer,
    [printerApi.reducerPath]: printerApi.reducer,
    [networkApi.reducerPath]: networkApi.reducer,
    [upsApi.reducerPath]: upsApi.reducer,
    [cctvApi.reducerPath]: cctvApi.reducer,
    [otherApi.reducerPath]: otherApi.reducer,
    [issueApi.reducerPath]: issueApi.reducer,
    [stockApi.reducerPath]: stockApi.reducer,
    [sundryApi.reducerPath]: sundryApi.reducer,
    [reportApi.reducerPath]: reportApi.reducer,
    [assetReportApi.reducerPath]: assetReportApi.reducer,
    [vendorApi.reducerPath]: vendorApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      employeeApi.middleware,
      computerApi.middleware,
      printerApi.middleware,
      networkApi.middleware,
      upsApi.middleware,
      cctvApi.middleware,
      otherApi.middleware,
      issueApi.middleware,
      stockApi.middleware,
      sundryApi.middleware,
      reportApi.middleware,
      assetReportApi.middleware,
      vendorApi.middleware,
    ),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
