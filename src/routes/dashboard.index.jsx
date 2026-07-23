import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_ROUTE } from "@/constants";
import { PageSkeleton } from "@/components/common/SkeletonLoaders";

export default function DashboardIndex() {
  const { user, hydrated } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!hydrated) return;
    if (user) navigate(DASHBOARD_ROUTE[user.role]);
    else navigate("/auth?mode=login");
  }, [hydrated, user, navigate]);
  return <PageSkeleton />;
}
