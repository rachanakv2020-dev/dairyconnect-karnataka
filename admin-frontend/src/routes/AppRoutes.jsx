import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { GuidesPage } from '../pages/guides/GuidesPage';
import { BreedsPage } from '../pages/breeds/BreedsPage';
import { FeedingPage } from '../pages/feeding/FeedingPage';
import { HealthcarePage } from '../pages/healthcare/HealthcarePage';
import { ShedPlannerPage } from '../pages/shed-planner/ShedPlannerPage';
import { CalculatorPage } from '../pages/calculator/CalculatorPage';
import { SchemesPage } from '../pages/schemes/SchemesPage';
import { FarmerStoriesPage } from '../pages/farmer-stories/FarmerStoriesPage';
import { SurveysPage } from '../pages/surveys/SurveysPage';
import { CommunityPage } from '../pages/community/CommunityPage';
import { UsersPage } from '../pages/users/UsersPage';
import { AdminsPage } from '../pages/admins/AdminsPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { ReportsPage } from '../pages/reports/ReportsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/breeds" element={<BreedsPage />} />
          <Route path="/feeding" element={<FeedingPage />} />
          <Route path="/healthcare" element={<HealthcarePage />} />
          <Route path="/shed-planner" element={<ShedPlannerPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/farmer-stories" element={<FarmerStoriesPage />} />
          <Route path="/surveys" element={<SurveysPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/admins" element={<AdminsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
