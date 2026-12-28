"use client";

import { useState } from "react";

import {
  Search,
  Bell,
  ChevronDown,
  CheckCircle2,
  Menu,
} from "lucide-react";

export default function Topbar({
  onMenuClick,
}: {
  onMenuClick?: () => void;
}) {

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="topbar">

      <div className="topbar-left">

        <button
          className="mobile-menu-button"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>

        <div className="breadcrumb">
          Workspace <span>/</span> <strong>Dashboard</strong>
        </div>

      </div>

      <div className="topbar-right">

        {/* Search */}
        <div className="topbar-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search anything..."
          />

          <kbd>⌘ K</kbd>
        </div>

        {/* System Status */}
        <div className="system-status">
          <CheckCircle2 size={16} />
          <span>All Systems Operational</span>
        </div>

        {/* Notifications */}
        <div className="topbar-dropdown-wrapper">

          <button
            className="notification-button"
            onClick={() =>
              setShowNotifications(!showNotifications)
            }
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="topbar-dropdown">
              <h3>Notifications</h3>

              <div className="notification-item">
                <CheckCircle2 size={18} />
                <div>
                  <strong>Deployment successful</strong>
                  <p>Your latest deployment completed.</p>
                </div>
              </div>

              <div className="notification-item">
                <Bell size={18} />
                <div>
                  <strong>System update</strong>
                  <p>Your infrastructure is operational.</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Profile */}
        <div className="topbar-dropdown-wrapper">

          <button
            className="topbar-profile"
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="profile-avatar">H</div>
            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="topbar-dropdown profile-dropdown">
              <strong>Admin User</strong>
              <p>admin@nexops.ai</p>
              <hr />
              <button>My Profile</button>
              <button>Account Settings</button>
              <button>Sign Out</button>
            </div>
          )}

        </div>

      </div>

    </header>
  );
}