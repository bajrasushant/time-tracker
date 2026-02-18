"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AuthContextType {
    userId: string | null;
    username: string | null;
    isLoading: boolean;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [userId, setUserId] = useState<string | null>(null);
    const [username, setUsername] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const storedId = localStorage.getItem("userId");
        const storedName = localStorage.getItem("username");

        if (storedId) {
            setUserId(storedId);
            setUsername(storedName);
        }
        setIsLoading(false);
    }, []);

    const logout = () => {
        localStorage.clear();
        setUserId(null);
        setUsername(null);
        router.push("/");
    };

    return (
        <AuthContext.Provider value={{ userId, username, isLoading, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
};
