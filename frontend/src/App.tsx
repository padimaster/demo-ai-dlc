import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { IdentityPage } from "./pages/IdentityPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CampaignDetailPage } from "./pages/CampaignDetailPage";
import { CreateCampaignPage } from "./pages/CreateCampaignPage";
import { ContributionHistoryPage } from "./pages/ContributionHistoryPage";
import { AdminPage } from "./pages/AdminPage";

function RequireIdentity({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const displayName = localStorage.getItem("displayName");

  if (!displayName) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<IdentityPage />} />
      <Route
        path="/dashboard"
        element={
          <RequireIdentity>
            <DashboardPage />
          </RequireIdentity>
        }
      />
      <Route
        path="/campaigns/new"
        element={
          <RequireIdentity>
            <CreateCampaignPage />
          </RequireIdentity>
        }
      />
      <Route
        path="/campaigns/:id"
        element={
          <RequireIdentity>
            <CampaignDetailPage />
          </RequireIdentity>
        }
      />
      <Route
        path="/my-contributions"
        element={
          <RequireIdentity>
            <ContributionHistoryPage />
          </RequireIdentity>
        }
      />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
