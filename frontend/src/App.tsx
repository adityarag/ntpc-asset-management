import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './app/store';
import Layout from './components/layout/Layout';
import LoginPage from './pages/Login/LoginPage';
import HomePage from './pages/Home/HomePage';
import MasterPage from './pages/Master/MasterPage';
import LocationMasterPage from './pages/Master/LocationMaster/LocationMasterPage';
import EmployeeMasterPage from './pages/Master/EmployeeMaster/EmployeeMasterPage';
import ComputerMasterPage from './pages/Master/ComputerMaster/ComputerMasterPage';
import PrinterMasterPage from './pages/Master/PrinterMaster/PrinterMasterPage';
import NetworkMasterPage from './pages/Master/NetworkMaster/NetworkMasterPage';
import UpsMasterPage from './pages/Master/UpsMaster/UpsMasterPage';
import CctvMasterPage from './pages/Master/CctvMaster/CctvMasterPage';
import OtherMasterPage from './pages/Master/OtherMaster/OtherMasterPage';
import IssueRegPage from './pages/IssueReg/IssueRegPage';
import ComputerIssuePage from './pages/IssueReg/ComputerIssue/ComputerIssuePage';
import PrinterIssuePage from './pages/IssueReg/PrinterIssue/PrinterIssuePage';
import NetworkIssuePage from './pages/IssueReg/NetworkIssue/NetworkIssuePage';
import UpsIssuePage from './pages/IssueReg/UpsIssue/UpsIssuePage';
import CctvIssuePage from './pages/IssueReg/CctvIssue/CctvIssuePage';
import OtherIssuePage from './pages/IssueReg/OtherIssue/OtherIssuePage';
import StockRegPage from './pages/StockReg/StockRegPage';
import SundryPurchasePage from './pages/SundryPurchase/SundryPurchasePage';
import ReportPage from './pages/Report/ReportPage';
import AssetReportPage from './pages/AssetReport/AssetReportPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="master" element={<MasterPage />} />
        <Route path="master/locations" element={<LocationMasterPage />} />
        <Route path="master/employees" element={<EmployeeMasterPage />} />
        <Route path="master/computers" element={<ComputerMasterPage />} />
        <Route path="master/printers" element={<PrinterMasterPage />} />
        <Route path="master/network" element={<NetworkMasterPage />} />
        <Route path="master/ups" element={<UpsMasterPage />} />
        <Route path="master/cctv" element={<CctvMasterPage />} />
        <Route path="master/other" element={<OtherMasterPage />} />
        <Route path="issue-reg" element={<IssueRegPage />} />
        <Route path="issue-reg/computer" element={<ComputerIssuePage />} />
        <Route path="issue-reg/printer" element={<PrinterIssuePage />} />
        <Route path="issue-reg/network" element={<NetworkIssuePage />} />
        <Route path="issue-reg/ups" element={<UpsIssuePage />} />
        <Route path="issue-reg/cctv" element={<CctvIssuePage />} />
        <Route path="issue-reg/other" element={<OtherIssuePage />} />
        <Route path="stock-reg" element={<StockRegPage />} />
        <Route path="sundry-pur" element={<SundryPurchasePage />} />
        <Route path="report" element={<ReportPage />} />
        <Route path="asset-report" element={<AssetReportPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
