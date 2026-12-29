"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    FolderKanban,
    GitBranch,
    ExternalLink,
    Calendar,
    Loader2,
    Code2,
    Globe,
} from "lucide-react";

import api from "@/lib/api";
import Sidebar from "@/components/layouts/Sidebar";
import Topbar from "@/components/layouts/Topbar";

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

function ProjectDetailsContent() {

    const params = useParams();
    const router = useRouter();


    const projectId = params.id as string;

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProject = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/api/projects/${projectId}`);

            setProject(response.data.data);
        } catch (error: any) {
            console.error("Project Details Error:", error);

            setError(
                error.response?.data?.message || "Failed to load project details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchProject();
        }
    }, [projectId]);

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <Topbar />

                <div className="project-details-page">
                    {loading && (
                        <div className="project-details-loading">
                            <Loader2 size={32} className="animate-spin" />
                            <p>Loading project details...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="project-details-error">
                            <h2>Unable to load project</h2>
                            <p>{error}</p>

                            <button onClick={() => router.push("/projects")}>
                                <ArrowLeft size={17} />
                                Back to Projects
                            </button>
                        </div>
                    )}

                    {!loading && !error && project && (
                        <>
                            <button
                                className="project-back-btn"
                                onClick={() => router.push("/projects")}
                            >
                                <ArrowLeft size={18} />
                                Back to Projects
                            </button>

                            <div className="project-details-header">
                                <div className="project-details-heading">
                                    <div className="project-details-icon">
                                        <FolderKanban size={30} />
                                    </div>

                                    <div>
                                        <div className="projects-breadcrumb">
                                            <span>Workspace</span>
                                            <span>/</span>
                                            <span>Projects</span>
                                            <span>/</span>
                                            <strong>{project.name}</strong>
                                        </div>

                                        <h1>{project.name}</h1>

                                        <p>
                                            {project.description ||
                                                "No project description provided."}
                                        </p>
                                    </div>
                                </div>

                                {project.repositoryUrl && (
                                    <a
                                        href={project.repositoryUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="project-repo-btn"
                                    >
                                        <ExternalLink size={17} />
                                        Open Repository
                                    </a>
                                )}
                            </div>

                            <div className="project-details-stats">
                                <div className="project-detail-stat">
                                    <div className="project-detail-stat-icon purple">
                                        <Code2 size={22} />
                                    </div>

                                    <div>
                                        <span>Provider</span>
                                        <h3>{project.provider}</h3>
                                    </div>
                                </div>

                                <div className="project-detail-stat">
                                    <div className="project-detail-stat-icon green">
                                        <GitBranch size={22} />
                                    </div>

                                    <div>
                                        <span>Default Branch</span>
                                        <h3>{project.defaultBranch || "main"}</h3>
                                    </div>
                                </div>

                                <div className="project-detail-stat">
                                    <div className="project-detail-stat-icon blue">
                                        <Calendar size={22} />
                                    </div>

                                    <div>
                                        <span>Created On</span>
                                        <h3>
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </h3>
                                    </div>
                                </div>
                            </div>

                            <div className="project-details-content">
                                <section className="project-info-card">
                                    <div className="project-info-card-header">
                                        <h2>Repository Information</h2>
                                        <Globe size={21} />
                                    </div>

                                    <div className="project-info-row">
                                        <span>Repository Owner</span>
                                        <strong>
                                            {project.repositoryOwner || "Not connected"}
                                        </strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Repository Name</span>
                                        <strong>
                                            {project.repositoryName || "Not connected"}
                                        </strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Provider</span>
                                        <strong className="provider-badge">
                                            {project.provider}
                                        </strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Default Branch</span>
                                        <strong>{project.defaultBranch || "main"}</strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Repository URL</span>

                                        {project.repositoryUrl ? (
                                            <a
                                                href={project.repositoryUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                View Repository <ExternalLink size={14} />
                                            </a>
                                        ) : (
                                            <strong>Not connected</strong>
                                        )}
                                    </div>
                                </section>

                                <section className="project-info-card">
                                    <div className="project-info-card-header">
                                        <h2>Project Information</h2>
                                        <FolderKanban size={21} />
                                    </div>

                                    <div className="project-info-row">
                                        <span>Project Name</span>
                                        <strong>{project.name}</strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Project ID</span>
                                        <strong className="project-id">
                                            {project._id}
                                        </strong>
                                    </div>

                                    <div className="project-info-row">
                                        <span>Last Updated</span>
                                        <strong>
                                            {new Date(project.updatedAt).toLocaleDateString()}
                                        </strong>
                                    </div>

                                    <div className="project-info-description">
                                        <span>Description</span>
                                        <p>
                                            {project.description ||
                                                "No description provided."}
                                        </p>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function ProjectDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="project-details-loading">
                    <Loader2 size={32} className="animate-spin" />
                    <p>Loading project details...</p>
                </div>
            }
        >
            <ProjectDetailsContent />
        </Suspense>
    );
}