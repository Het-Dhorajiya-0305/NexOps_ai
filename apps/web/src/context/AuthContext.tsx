"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import api from "@/lib/api";

interface User {
    id: string;
    name: string;
    username?: string;
    email: string;
    avatar?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (
        username: string,
        email: string,
        password: string
    ) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Check existing authentication
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await api.get("/api/auth/me");
                setUser(response.data.user);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Login
    const login = async (email: string, password: string) => {
        const response = await api.post("/api/auth/login", {
            email,
            password,
        });

        setUser(response.data.user);
    };

    // Register
    const register = async (
        username: string,
        email: string,
        password: string
    ) => {
        const response = await api.post("/api/auth/register", {
            username,
            email,
            password,
        });

        setUser(response.data.user);
    };

    // Logout
    const logout = async () => {
        try {
            await api.post("/api/auth/logout");
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom authentication hook
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}