import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import DashboardHome from '../../components/admin/DashboardHome';
import AdminListings from '../../components/admin/AdminListings';
import AdminUsers from '../../components/admin/AdminUsers';
import AdminFeedback from '../../components/admin/AdminFeedback';
import AdminDemands from '../../components/admin/AdminDemands';
import { useAdminStats } from '../../hooks/useData';

export default function AdminDashboard() {
  const { stats, loading } = useAdminStats();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <AdminSidebar newFeedbackCount={stats?.newFeedback ?? 0} />
      <main style={{ flex: 1, background: '#F8F8FC', minHeight: '100vh', minWidth: 0, overflowY: 'auto' }}>
        <Routes>
          {/* index — matches /admin exactly */}
          <Route index element={<DashboardHome stats={stats} loading={loading} />} />

          {/* sub-pages — paths are RELATIVE (no leading slash) */}
          <Route path="listings" element={<AdminListings />} />
          <Route path="users"    element={<AdminUsers />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="demands"  element={<AdminDemands />} />

          {/* catch unknown admin sub-routes */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
