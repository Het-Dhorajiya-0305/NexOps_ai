"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowUpRight, RefreshCw } from "lucide-react";

interface Deployment {
  id: string;
  projectName: string;
  environment: string;
  status: "Success" | "Failed" | "In Progress";
  deployedAt: string;
}

export default function RecentDeployments() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDeployments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/recent-deployments`
      );

      setDeployments(response.data.data);
    } catch (err) {
      setError("Unable to load recent deployments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeployments();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="dashboard-panel recent-panel">
      <div className="panel-header">
        <div>
          <h2>Recent Deployments</h2>
          <p>Monitor your latest project deployments.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDeployments}
          disabled={loading}
          aria-label="Refresh deployments"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <p className="table-message">Loading deployments...</p>
      ) : error ? (
        <div className="table-message">
          <p className="error-message">{error}</p>
          <button onClick={fetchDeployments}>Try again</button>
        </div>
      ) : deployments.length === 0 ? (
        <p className="table-message">No deployments found.</p>
      ) : (
        <div className="table-responsive">
          <table className="deployment-table">
            <thead>
              <tr>
                <th>PROJECT</th>
                <th>ENVIRONMENT</th>
                <th>STATUS</th>
                <th>DEPLOYED AT</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {deployments.map((deployment) => (
                <tr key={deployment.id}>
                  <td>
                    <div className="deployment-project">
                      <strong>{deployment.projectName}</strong>
                      <span>{deployment.id}</span>
                    </div>
                  </td>

                  <td>
                    <span className="environment-badge">
                      {deployment.environment}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${deployment.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      <span className="status-dot"></span>
                      {deployment.status}
                    </span>
                  </td>

                  <td className="deployment-date">
                    {formatDate(deployment.deployedAt)}
                  </td>

                  <td>
                    <button
                      className="deployment-action"
                      title={`View ${deployment.id}`}
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="recent-footer">
        <span>Showing {deployments.length} deployments</span>
        <button className="view-all-button">
          View all deployments →
        </button>
      </div>
    </div>
  );
}