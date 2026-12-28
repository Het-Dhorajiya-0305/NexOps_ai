"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { TrendingUp } from "lucide-react";

interface AnalyticsData {
  name: string;
  successful: number;
  failed: number;
}

export default function DeploymentAnalytics() {
  const [period, setPeriod] = useState("weekly");
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/analytics`,
          {
            params: { period },
          }
        );

        setData(response.data.data);
      } catch (err) {
        setError("Unable to load deployment analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [period]);

  const totalSuccessful = data.reduce(
    (sum, item) => sum + item.successful,
    0
  );

  return (
    <div className="dashboard-panel deployment-panel">
      <div className="panel-header">
        <div>
          <h2>Deployment Analytics</h2>
          <p>Track your deployment performance over time.</p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="analytics-select"
        >
          <option value="weekly">Last 7 Days</option>
          <option value="monthly">Last 30 Days</option>
        </select>
      </div>

      {loading ? (
        <p>Loading analytics...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          <div className="analytics-summary">
            <div>
              <h3>Deployment Activity</h3>
              <div className="analytics-total">{totalSuccessful}</div>
              <p>
                <TrendingUp size={15} />
                Successful deployments
              </p>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-success"></i>
                Successful
              </span>
              <span>
                <i className="legend-failed"></i>
                Failed
              </span>
            </div>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient
                    id="successGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#7455df" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7455df" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eeeeF3"
                />

                <XAxis dataKey="name" />
                <YAxis />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="successful"
                  stroke="#7455df"
                  fill="url(#successGradient)"
                  strokeWidth={3}
                />

                <Area
                  type="monotone"
                  dataKey="failed"
                  stroke="#e05252"
                  fill="#e0525220"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}