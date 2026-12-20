import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import DashboardLayout from '../layouts/DashboardLayout';

import Login from '../pages/Login';
import Register from '../pages/Register';
import Overview from '../pages/Overview';
import Jobs from '../pages/Jobs';
import JobDetail from '../pages/JobDetail';
import Candidates from '../pages/Candidates';
import CandidateDetail from '../pages/CandidateDetail';
import Applications from '../pages/Applications';
import Interviews from '../pages/Interviews';
import Analytics from '../pages/Analytics';
import Notifications from '../pages/Notifications';
import UserManagement from '../pages/UserManagement';
import Settings from '../pages/Settings';
import CandidatePortal from '../pages/CandidatePortal';
import NotFound from '../pages/NotFound';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'candidate' ? '/portal' : '/overview'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/overview"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Overview />
            </RoleRoute>
          }
        />
        <Route
          path="/jobs"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Jobs />
            </RoleRoute>
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <RoleRoute roles={['admin', 'recruiter', 'candidate']}>
              <JobDetail />
            </RoleRoute>
          }
        />
        <Route
          path="/candidates"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Candidates />
            </RoleRoute>
          }
        />
        <Route
          path="/candidates/:id"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <CandidateDetail />
            </RoleRoute>
          }
        />
        <Route
          path="/applications"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Applications />
            </RoleRoute>
          }
        />
        <Route
          path="/interviews"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Interviews />
            </RoleRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <RoleRoute roles={['admin', 'recruiter']}>
              <Analytics />
            </RoleRoute>
          }
        />
        <Route
          path="/users"
          element={
            <RoleRoute roles={['admin']}>
              <UserManagement />
            </RoleRoute>
          }
        />
        <Route
          path="/portal"
          element={
            <RoleRoute roles={['candidate']}>
              <CandidatePortal />
            </RoleRoute>
          }
        />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
