
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import MainLayout from './pages/MainLayout';
import DashboardPage from './pages/DashboardPage';
import QRScanPage from './pages/QRScanPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import UpdateInspectionPage from './pages/UpdateInspectionPage';
import HistoryPage from './pages/HistoryPage';
import VendorsPage from './pages/VendorsPage';
import TestPage from './pages/TestPage';
import DebugTestPage from './pages/DebugTestPage';
import UpdateConditionPage from './pages/UpdateConditionPage';

export default function App() {
  const [inspector, setInspector] = useState(null);
  const navigate = typeof useNavigate === 'function' ? useNavigate() : null;

  // Check for saved inspector data on component mount
  useEffect(() => {
    const savedInspector = localStorage.getItem('inspector');
    if (savedInspector) {
      try {
        setInspector(JSON.parse(savedInspector));
      } catch (err) {
        console.error('Error parsing saved inspector data:', err);
        localStorage.removeItem('inspector');
      }
    }
  }, []);

  const handleLogin = (data) => {
    setInspector(data);
    localStorage.setItem('inspector', JSON.stringify(data));
    if (navigate) navigate('/dashboard');
  };

  const handleLogout = () => {
    setInspector(null);
    localStorage.removeItem('inspector');
    if (navigate) navigate('/');
  };

  if (!inspector) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <MainLayout onLogout={handleLogout}>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scan" element={<QRScanPage />} />
        <Route path="/product/:qr" element={<ProductDetailsPage />} />
        <Route path="/product/code/:itemCode" element={<ProductDetailsPage />} />
        <Route path="/update-condition/:itemCode" element={<UpdateConditionPage />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/debug" element={<DebugTestPage />} />
        <Route path="/vendors" element={<VendorsPage />} />
        <Route path="/product/id/:itemId" element={<ProductDetailsPage />} />
        <Route path="/update/:item_uid" element={<UpdateInspectionPage inspector={inspector} />} />
        <Route path="/history" element={<HistoryPage inspector={inspector} />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </MainLayout>
  );
}

