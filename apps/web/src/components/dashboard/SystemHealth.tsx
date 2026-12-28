"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  Cpu,
  Database,
  HardDrive,
  Server,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

interface Service {
  name: string;
  status: string;
}

interface SystemHealthData {
  status: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  uptime: string;
  services: Service[];
}

export default function SystemHealth() {
  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHealth = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/system-health`
      );

      setHealth(response.data.data);
    } catch (err) {
      setError("Unable to load system health.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const metrics = [
    {
      name: "CPU Usage",
      value: health?.cpuUsage ?? 0,
      icon: Cpu,
    },
    {
      name: "Memory Usage",
      value: health?.memoryUsage ?? 0,
      icon: Database,
    },
    {
      name: "Disk Usage",
      value: health?.diskUsage ?? 0,
      icon: HardDrive,
    },
  ];

  return (
    <div className="dashboard-panel system-health-panel">
      <div className="panel-header">
        <div>
          <h2>System Health</h2>
          <p>Monitor your infrastructure performance.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchHealth}
          disabled={loading}
          aria-label="Refresh system health"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <p className="health-message">Loading system health...</p>
      ) : error ? (
        <div className="health-message">
          <p className="error-message">{error}</p>
          <button onClick={fetchHealth}>Try again</button>
        </div>
      ) : health ? (
        <>
          <div className="overall-health">
            <div className="health-status-icon">
              <Activity size={22} />
            </div>

            <div>
              <span>Overall System Status</span>
              <h3>{health.status}</h3>
            </div>

            <CheckCircle2 className="health-check" size={22} />
          </div>

          <div className="health-metrics">
            {metrics.map((metric) => {
              const Icon = metric.icon;

              return (
                <div className="health-metric" key={metric.name}>
                  <div className="health-metric-header">
                    <div>
                      <Icon size={17} />
                      <span>{metric.name}</span>
                    </div>

                    <strong>{metric.value}%</strong>
                  </div>

                  <div className="health-progress">
                    <div
                      className="health-progress-value"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, metric.value)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="uptime-section">
            <div>
              <Server size={17} />
              <span>Server Uptime</span>
            </div>

            <strong>{health.uptime}</strong>
          </div>

          <div className="services-section">
            <h3>Services Status</h3>

            {health.services.map((service) => (
              <div className="service-row" key={service.name}>
                <span>{service.name}</span>

                <span
                  className={`service-status ${
                    service.status.toLowerCase() === "operational"
                      ? "operational"
                      : "service-warning"
                  }`}
                >
                  <span className="status-dot" />
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}