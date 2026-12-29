"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    Zap,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import axios from "axios";

export default function LoginPage() {
    const router = useRouter();
    const { login, user, loading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && user) router.replace("/");
    }, [user, loading, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login(email, password);
            router.replace("/");
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || "Unable to sign in.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || user) {
        return (
            <div className="auth-loading">
                <div className="auth-spinner" />
            </div>
        );
    }

    const handleGoogleLogin = () => {
        window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`;
    };

    return (
        <main className="auth-page">
            <div className="auth-glow auth-glow-purple" />
            <div className="auth-glow auth-glow-blue" />

            <div className="auth-container">

                {/* Branding */}
                <section className="auth-brand">
                    <div className="auth-logo">
                        <div className="auth-logo-icon">
                            <Zap size={25} />
                        </div>
                        <span className="auth-logo-text">
                            NexOps<span>AI</span>
                        </span>
                    </div>

                    <div className="auth-badge">
                        <Sparkles size={15} />
                        Intelligent DevOps Platform
                    </div>

                    <h1 className="auth-heading">
                        Deploy smarter.
                        <br />
                        <span>Operate faster.</span>
                        <br />
                        Scale confidently.
                    </h1>

                    <p className="auth-description">
                        Simplify your DevOps workflow with AI-powered
                        infrastructure management, deployments and
                        intelligent troubleshooting.
                    </p>

                    <div className="auth-features">
                        {[
                            "AI-powered deployment assistance",
                            "Intelligent infrastructure monitoring",
                            "Centralized DevOps management",
                        ].map((item) => (
                            <div key={item} className="auth-feature">
                                <div className="auth-feature-icon">
                                    <ShieldCheck size={16} />
                                </div>
                                {item}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Login Form */}
                <section className="auth-form-wrapper">

                    <div className="auth-mobile-logo">
                        <div className="auth-logo-icon">
                            <Zap size={24} />
                        </div>
                        <span className="auth-logo-text">
                            NexOps<span>AI</span>
                        </span>
                    </div>

                    <div className="auth-card">

                        <div className="auth-card-header">
                            <h2>Welcome back 👋</h2>
                            <p>Sign in to continue to your workspace.</p>
                        </div>

                        {error && <div className="auth-error">{error}</div>}

                        <form onSubmit={handleLogin} className="auth-form">

                            <div className="auth-field">
                                <label className="auth-label">Email address</label>

                                <div className="auth-input-wrapper">
                                    <Mail className="auth-input-icon" size={19} />

                                    <input
                                        className="auth-input"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@company.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-field">
                                <label className="auth-label">Password</label>

                                <div className="auth-input-wrapper">
                                    <Lock className="auth-input-icon" size={19} />

                                    <input
                                        className="auth-input auth-input-password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={submitting}
                            >
                                {submitting ? "Signing in..." : "Sign In"}
                                {!submitting && <ArrowRight size={19} />}
                            </button>

                            <div className="auth-divider">
                                <span>OR</span>
                            </div>

                            <button
                                type="button"
                                onClick={handleGoogleLogin}
                                className="auth-google-button"
                            >
                                <svg viewBox="0 0 48 48" width="20" height="20">
                                    <path
                                        fill="#EA4335"
                                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.27 5.64c4.24-3.92 7.5-9.71 7.5-17.29Z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.27-5.64c-2.02 1.35-4.6 2.14-8.64 2.14-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                                    />
                                </svg>

                                Continue with Google
                            </button>

                        </form>

                        <div className="auth-divider">
                            SECURE AUTHENTICATION
                        </div>

                        <p className="auth-switch">
                            Don't have an account?{" "}
                            <Link href="/register">Create account</Link>
                        </p>

                    </div>

                    <p className="auth-copyright">
                        © 2026 NexOps AI. All rights reserved.
                    </p>

                </section>
            </div>
        </main>
    );
}