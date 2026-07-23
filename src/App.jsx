import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Toaster } from "./components/ui/sonner";

// Import Route Components
import LandingPage from "./routes/index.jsx";
import AboutPage from "./routes/about.jsx";
import AuthPage from "./routes/auth.jsx";
import FeaturesPage from "./routes/features.jsx";
import DashboardLayout from "./routes/dashboard.jsx";
import DashboardIndex from "./routes/dashboard.index.jsx";
import DashboardAnalytics from "./routes/dashboard.analytics.jsx";
import DashboardLeaderboard from "./routes/dashboard.leaderboard.jsx";
import DashboardNgo from "./routes/dashboard.ngo.jsx";
import DashboardProfile from "./routes/dashboard.profile.jsx";
import DashboardRestaurant from "./routes/dashboard.restaurant.jsx";
import DashboardSettings from "./routes/dashboard.settings.jsx";
import DashboardVolunteer from "./routes/dashboard.volunteer.jsx";
import NewDonationPage from "./routes/dashboard.donations.new.jsx";
import DonationDetailPage from "./routes/dashboard.donations.$id.jsx";
import DashboardAdmin from "./routes/dashboard.admin.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/features" element={<FeaturesPage />} />

              {/* Dashboard Routes (Nested) */}
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardIndex />} />
                <Route path="analytics" element={<DashboardAnalytics />} />
                <Route path="leaderboard" element={<DashboardLeaderboard />} />
                <Route path="ngo" element={<DashboardNgo />} />
                <Route path="profile" element={<DashboardProfile />} />
                <Route path="restaurant" element={<DashboardRestaurant />} />
                <Route path="settings" element={<DashboardSettings />} />
                <Route path="volunteer" element={<DashboardVolunteer />} />
                <Route path="donations/new" element={<NewDonationPage />} />
                <Route path="donations/:id" element={<DonationDetailPage />} />
                <Route path="admin" element={<DashboardAdmin />} />
              </Route>

              {/* Catch-all Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
