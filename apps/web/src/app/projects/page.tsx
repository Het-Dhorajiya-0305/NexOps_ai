"use client";

import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    FolderKanban,
    GitBranch,
    ExternalLink,
    Trash2,
    Pencil,
    Loader2,
    FolderOpen,
    Code2
} from "lucide-react";

import api from "@/lib/api";
import Sidebar from "@/components/layouts/Sidebar";
import Topbar from "@/components/layouts/Topbar";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import Link from "next/link";

interface Project {
    _id: string;
    name: string;
    description: string;
    repositoryUrl: string | null;
    provider: "github" | "gitlab" | "bitbucket" | "other";
    repositoryOwner: string | null;
    repositoryName: string | null;
    defaultBranch: string;
    createdAt: string;
    updatedAt: string;
}

export default function ProjectsPage() {


    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const [githubMessage, setGithubMessage] = useState("");

    const handleConnectGitHub = () => {
        const API_URL =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

        window.location.href = `${API_URL}/api/github/connect`;
    };

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/projects");
            setProjects(response.data.data || []);
        } catch (error: any) {
            console.error("Fetch Projects Error:", error);
            setError(error.response?.data?.message || "Failed to fetch projects.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const githubStatus = params.get("github");

        if (githubStatus === "connected") {
            setGithubMessage("GitHub connected successfully!");
        } else if (githubStatus === "cancelled") {
            setGithubMessage("GitHub connection was cancelled.");
        } else if (githubStatus === "error") {
            setGithubMessage("GitHub connection failed. Please try again.");
        }

        if (githubStatus) {
            window.history.replaceState({}, "", "/projects");
        }
    }, []);

    const filteredProjects = projects.filter((project) =>
        `${project.name} ${project.description}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/projects/${id}`);
            setProjects((prev) => prev.filter((project) => project._id !== id));
        } catch (error: any) {
            alert(error.response?.data?.message || "Failed to delete project.");
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <Topbar />

                <div className="projects-page">
                    <div className="projects-header">
                        <div>
                            <div className="projects-breadcrumb">
                                <span>Workspace</span>
                                <span>/</span>
                                <strong>Projects</strong>
                            </div>

                            <h1>Projects</h1>
                            <p>
                                Manage your repositories, track development projects, and
                                organize your workflow.
                            </p>
                        </div>

                        <div className="projects-header-actions">

                            <button
                                className="connect-github-btn"
                                onClick={handleConnectGitHub}
                            >
                                <Code2 size={19} />
                                Connect GitHub
                            </button>

                            <button
                                className="create-project-btn"
                                onClick={() => setShowCreateModal(true)}
                            >
                                <Plus size={19} />
                                New Project
                            </button>

                        </div>
                    </div>

                    <div className="projects-stats">
                        <div className="project-stat-card">
                            <div className="project-stat-icon purple">
                                <FolderKanban size={22} />
                            </div>
                            <div>
                                <p>Total Projects</p>
                                <h2>{projects.length}</h2>
                                <span>Projects in your workspace</span>
                            </div>
                        </div>

                        <div className="project-stat-card">
                            <div className="project-stat-icon green">
                                <GitBranch size={22} />
                            </div>
                            <div>
                                <p>Connected Repositories</p>
                                <h2>{projects.filter((p) => p.repositoryUrl).length}</h2>
                                <span>Repositories connected</span>
                            </div>
                        </div>

                        <div className="project-stat-card">
                            <div className="project-stat-icon blue">
                                <Code2 size={22} />
                            </div>
                            <div>
                                <p>Other Projects</p>
                                <h2>{projects.filter((p) => !p.repositoryUrl).length}</h2>
                                <span>Without a repository</span>
                            </div>
                        </div>
                    </div>

                    <div className="projects-section">
                        <div className="projects-section-heading">
                            <div>
                                <h2>Your Projects</h2>
                                <p>All your development projects in one place.</p>
                            </div>

                            <span className="project-count">
                                {filteredProjects.length} Projects
                            </span>
                        </div>

                        <div className="projects-toolbar">
                            <div className="projects-search">
                                <Search size={19} />
                                <input
                                    type="text"
                                    placeholder="Search by project name or description..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {loading && (
                            <div className="projects-loading">
                                <Loader2 className="animate-spin" size={30} />
                                <p>Loading your projects...</p>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="projects-error">
                                <p>{error}</p>
                                <button onClick={fetchProjects}>Try Again</button>
                            </div>
                        )}

                        {!loading && !error && filteredProjects.length === 0 && (
                            <div className="projects-empty">
                                <div className="empty-icon">
                                    <FolderOpen size={38} />
                                </div>

                                <h2>
                                    {search ? "No matching projects" : "Your workspace is empty"}
                                </h2>

                                <p>
                                    {search
                                        ? "Try another search term."
                                        : "Create your first project and start managing your development workflow."}
                                </p>

                                {!search && (
                                    <button
                                        className="create-project-btn"
                                        onClick={() => setShowCreateModal(true)}
                                    >
                                        <Plus size={18} />
                                        Create Your First Project
                                    </button>
                                )}
                            </div>
                        )}

                        {!loading && !error && filteredProjects.length > 0 && (
                            <div className="projects-grid">
                                {filteredProjects.map((project) => (
                                    <div className="project-card" key={project._id}>
                                        <div className="project-card-top">
                                            <div className="project-folder-icon">
                                                <FolderKanban size={23} />
                                            </div>

                                            <div className="project-actions">
                                                <button
                                                    title="Edit project"
                                                    onClick={() => setEditingProject(project)}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    title="Delete project"
                                                    onClick={() => handleDelete(project._id)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </div>

                                        <h3>
                                            <Link
                                                href={`/projects/${project._id}`}
                                                className="project-title-link"
                                            >
                                                {project.name}
                                            </Link>
                                        </h3>

                                        <p className="project-description">
                                            {project.description || "No description provided."}
                                        </p>

                                        <div className="project-provider">
                                            {project.provider}
                                        </div>

                                        <div className="project-repository">
                                            <GitBranch size={16} />
                                            <span>
                                                {project.repositoryOwner && project.repositoryName
                                                    ? `${project.repositoryOwner}/${project.repositoryName}`
                                                    : project.repositoryUrl || "No repository connected"}
                                            </span>
                                        </div>

                                        <div className="project-card-footer">
                                            <div>
                                                <GitBranch size={15} />
                                                <span>{project.defaultBranch || "main"}</span>
                                            </div>

                                            {project.repositoryUrl && (
                                                <a
                                                    href={project.repositoryUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Open repository"
                                                >
                                                    <ExternalLink size={17} />
                                                </a>
                                            )}
                                        </div>

                                        <div className="project-created">
                                            Created{" "}
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
            {showCreateModal && (
                <CreateProjectModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={fetchProjects}
                />
            )}
            {editingProject && (
                <CreateProjectModal
                    project={editingProject}
                    onClose={() => setEditingProject(null)}
                    onSuccess={fetchProjects}
                />
            )}
            {githubMessage && (
                <div className="github-status-message">
                    {githubMessage}
                    <button onClick={() => setGithubMessage("")}>
                        ×
                    </button>
                </div>
            )}
        </div>
    );
}