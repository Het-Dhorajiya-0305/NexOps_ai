import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  description: string;
}

export default function StatCard({
  title,
  value,
  icon,
  description,
}: StatCardProps) {
  return (
    <div className="stat-card">

      {/* Card Header */}
      <div className="stat-card-header">
        <p className="stat-card-title">{title}</p>

        <div className="stat-card-icon">
          {icon}
        </div>
      </div>

      {/* Card Value */}
      <h2 className="stat-card-value">
        {value}
      </h2>

      {/* Card Description */}
      <p className="stat-card-description">
        {description}
      </p>

    </div>
  );
}