"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  Rocket,
  Bot,
  Server,
  Activity,
  Bug,
  Users,
  CreditCard,
  Settings,
  Zap,
  ChevronLeft,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Deployments", href: "/deployments", icon: Rocket },
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "Infrastructure", href: "/infrastructure", icon: Server },
  { name: "Monitoring", href: "/monitoring", icon: Activity },
  { name: "Troubleshooting", href: "/troubleshooting", icon: Bug },
  { name: "Team Management", href: "/team", icon: Users },
  { name: "Billing & Usage", href: "/billing", icon: CreditCard },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Zap size={23} />
        </div>

        <div>
          <h2>NexOps AI</h2>
          <p>Autonomous DevOps</p>
        </div>
      </div>

      {/* Workspace */}
      <div className="sidebar-section-title">
        WORKSPACE
      </div>

      {/* Navigation */}
      <nav className="sidebar-navigation">

        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`sidebar-link ${
                active ? "active" : ""
              }`}
            >
              <Icon size={19} />

              <span>{item.name}</span>
            </Link>
          );
        })}

      </nav>

      {/* Upgrade Card */}
      <div className="sidebar-bottom">

        <div className="upgrade-card">

          <div className="upgrade-icon">
            <Zap size={20} />
          </div>

          <h3>Upgrade to Pro</h3>

          <p>
            Unlock advanced AI automation and unlimited deployments.
          </p>

          <button>
            Explore Plans →
          </button>

        </div>

        {/* User Profile */}
        <div className="sidebar-profile">

          <div className="profile-avatar">
            H
          </div>

          <div className="profile-details">
            <h4>Admin User</h4>
            <p>admin@nexops.ai</p>
          </div>

          <ChevronLeft size={17} />

        </div>

      </div>

    </aside>
  );
}