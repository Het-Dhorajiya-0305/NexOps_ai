"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface Project {
  _id: string;
  name: string;
  description: string;
  repositoryUrl: string | null;
  provider: "github" | "gitlab" | "bitbucket" | "other";
  defaultBranch: string;
}

interface CreateProjectModalProps {
  onClose: () => void;
  onSuccess: () => void;
  project?: Project | null;
}

export default function CreateProjectModal({
  onClose,
  onSuccess,
  project,
}: CreateProjectModalProps) {
  const [formData, setFormData] = useState({
    name: project?.name || "",
    description: project?.description || "",
    repositoryUrl: project?.repositoryUrl || "",
    provider: project?.provider || "github",
    defaultBranch: project?.defaultBranch || "main",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Project name is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      if (project) {
        await api.put(`/api/projects/${project._id}`, formData);
      } else {
        await api.post("/api/projects", formData);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          `Failed to ${project ? "update" : "create"} project.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="project-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{project ? "Edit Project" : "Create New Project"}</h2>
            <p>
              {project
                ? "Update your project information."
                : "Add your repository to NexOps AI."}
            </p>
          </div>

          <button type="button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="modal-error">{error}</div>}

          <div className="modal-form-group">
            <label>Project Name *</label>
            <input
              type="text"
              name="name"
              placeholder="e.g. My Next.js App"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="modal-form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your project..."
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="modal-form-group">
            <label>Repository URL</label>
            <input
              type="url"
              name="repositoryUrl"
              placeholder="https://github.com/username/repository"
              value={formData.repositoryUrl}
              onChange={handleChange}
            />
          </div>

          <div className="modal-form-row">
            <div className="modal-form-group">
              <label>Provider</label>
              <select
                name="provider"
                value={formData.provider}
                onChange={handleChange}
              >
                <option value="github">GitHub</option>
                <option value="gitlab">GitLab</option>
                <option value="bitbucket">Bitbucket</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="modal-form-group">
              <label>Default Branch</label>
              <input
                type="text"
                name="defaultBranch"
                value={formData.defaultBranch}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="modal-cancel-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="modal-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {project ? "Updating..." : "Creating..."}
                </>
              ) : project ? (
                "Update Project"
              ) : (
                "Create Project"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}