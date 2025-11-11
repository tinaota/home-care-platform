import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import CaregiverSchedule from "./pages/CaregiverSchedule";
import VisitDetail from "./pages/VisitDetail";
import VisitDocumentation from "./pages/VisitDocumentation";
import Documentation from "./pages/Documentation";
import DocumentationReview from "./pages/DocumentationReview";
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientSchedule from "./pages/patient/PatientSchedule";
import PatientVitals from "./pages/patient/PatientVitals";
import CareTeam from "./pages/patient/CareTeam";
import VitalsMonitoring from "./pages/VitalsMonitoring";
import Messages from "./pages/Messages";
import Patients from "./pages/Patients";
import PatientProfile from "./pages/PatientProfile";
import Caregivers from "./pages/Caregivers";
import CaregiverProfile from "./pages/CaregiverProfile";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/schedule"
              element={
                <ProtectedRoute>
                  <Schedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-schedule"
              element={
                <ProtectedRoute allowedRoles={['caregiver']}>
                  <CaregiverSchedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/visit/:visitId"
              element={
                <ProtectedRoute>
                  <VisitDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/visit/:visitId/documentation"
              element={
                <ProtectedRoute>
                  <VisitDocumentation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documentation"
              element={
                <ProtectedRoute>
                  <DocumentationReview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/schedule"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientSchedule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/vitals"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientVitals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/visit/:visitId"
              element={
                <ProtectedRoute>
                  <VisitDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/care-team"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <CareTeam />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vitals"
              element={
                <ProtectedRoute>
                  <VitalsMonitoring />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <Messages />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patients"
              element={
                <ProtectedRoute>
                  <Patients />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patients/:patientId"
              element={
                <ProtectedRoute>
                  <PatientProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/caregivers"
              element={
                <ProtectedRoute>
                  <Caregivers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/caregivers/:caregiverId"
              element={
                <ProtectedRoute>
                  <CaregiverProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
