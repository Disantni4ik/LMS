import { jwtDecode } from 'jwt-decode';
import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type UserRole = 'admin' | 'teacher' | 'student';

interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    role: UserRole;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined,
);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [token, setToken] = useState<string | null>(
        localStorage.getItem('token'),
    );
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token) {
            try {
                setUser(jwtDecode(token) as User);
            } catch (e) {
                console.error('Помилка парсингу даних користувача');
                logout();
            }
        }
        setIsLoading(false);
    }, []);

    const login = (token: string) => {
        setToken(token);
        const decoded: User = jwtDecode(token);
        setUser(decoded);
        localStorage.setItem('token', token);
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
    };

    const value = {
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};
