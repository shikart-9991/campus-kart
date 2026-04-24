// REPLACE: client/src/App.jsx

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import Topbar         from './components/common/Topbar';
import Footer         from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute     from './components/common/AdminRoute';

import Home            from './pages/Home';
import Browse          from './pages/Browse';
import ListingDetail   from './pages/ListingDetail';
import Login           from './pages/Login';
import Register        from './pages/Register';
import ForgotPassword  from './pages/ForgotPassword';
import Demands         from './pages/Demands';
import SellRent        from './pages/SellRent';
import EditListing     from './pages/EditListing';
import Profile         from './pages/Profile';
import MyProfile       from './pages/MyProfile';
import AdminDashboard  from './pages/admin/AdminDashboard';

import './styles/global.css';

const NO_FOOTER = ['/login', '/register', '/forgot-password', '/admin'];

function Layout({ children }) {
  const location   = useLocation();
  const showFooter = !NO_FOOTER.some((p) => location.pathname.startsWith(p));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {children}
      {showFooter && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '13px',
              borderRadius: '10px',
              border: '1px solid #E8E8F0',
            },
            success: { iconTheme: { primary: '#F5A623', secondary: '#fff' } },
          }}
        />
        <Layout>
          <Routes>
            <Route path="/"                 element={<><Topbar /><Home /></>} />
            <Route path="/browse"           element={<><Topbar /><Browse /></>} />
            <Route path="/listing/:id"      element={<><Topbar /><ListingDetail /></>} />
            <Route path="/demands"          element={<><Topbar /><Demands /></>} />
            <Route path="/user/:id"         element={<><Topbar /><Profile /></>} />
            <Route path="/login"            element={<Login />} />
            <Route path="/register"         element={<Register />} />
            <Route path="/forgot-password"  element={<ForgotPassword />} />

            <Route path="/sell" element={
              <ProtectedRoute><Topbar /><SellRent /></ProtectedRoute>
            }/>
            <Route path="/listing/:id/edit" element={
              <ProtectedRoute><Topbar /><EditListing /></ProtectedRoute>
            }/>
            <Route path="/profile" element={
              <ProtectedRoute><Topbar /><MyProfile /></ProtectedRoute>
            }/>
            <Route path="/admin/*" element={
              <AdminRoute><AdminDashboard /></AdminRoute>
            }/>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}
