"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  FolderKanban,
  Rocket,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Activity,
  Clock,
  Plus,
} from "lucide-react";

import Sidebar from "@/components/layouts/Sidebar";
import Topbar from "@/components/layouts/Topbar";
import StatCard from "@/components/dashboard/StatsCards";
import DeploymentAnalytics from "@/components/dashboard/DeploymentAnalytics";
import RecentDeployments from "@/components/dashboard/RecentDeployments";
import SystemHealth from "@/components/dashboard/SystemHealth";
import AIAssistant from "@/components/dashboard/AIAssistant";

interface DashboardStats {
  totalProjects: number;
  activeDeployments: number;
  successfulDeployments: number;
  failedDeployments: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`
        );

        setStats(response.data.data);
      } catch {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="dashboard-layout">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="dashboard-main">

        {/* Topbar */}
        <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="dashboard-content">

          {/* Welcome Section */}
          <div className="welcome-section">
            <div>
              <p className="welcome-label">OVERVIEW</p>

              <h1>Welcome to NexOps AI 👋</h1>

              <p>
                Here's what's happening with your infrastructure today.
              </p>
            </div>

            <button className="primary-button">
              <Plus size={18} />
              New Project
            </button>
          </div>

          {/* Statistics */}
          <section className="dashboard-section">

            <div className="section-heading">
              <div>
                <h2>Platform Overview</h2>
                <p>Your deployment statistics at a glance.</p>
              </div>
            </div>

            {loading ? (
              <p className="text-gray-500">Loading dashboard...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : stats ? (
              <div className="stats-grid">

                <StatCard
                  title="Total Projects"
                  value={stats.totalProjects}
                  icon={<FolderKanban size={22} />}
                  description="Projects registered"
                />

                <StatCard
                  title="Active Deployments"
                  value={stats.activeDeployments}
                  icon={<Rocket size={22} />}
                  description="Currently running"
                />

                <StatCard
                  title="Successful Deployments"
                  value={stats.successfulDeployments}
                  icon={<CheckCircle size={22} />}
                  description="Successfully completed"
                />

                <StatCard
                  title="Failed Deployments"
                  value={stats.failedDeployments}
                  icon={<AlertCircle size={22} />}
                  description="Failed deployment attempts"
                />

              </div>
            ) : null}
          </section>

          {/* Lower Dashboard */}
          <section className="dashboard-grid">

            {/* Deployment Activity */}
            <DeploymentAnalytics />

            {/* System Health */}
            <SystemHealth />

          </section>

          {/* Recent Deployments */}
          <RecentDeployments />

          <AIAssistant />
          
        </main>
      </div>
    </div>
  );
}