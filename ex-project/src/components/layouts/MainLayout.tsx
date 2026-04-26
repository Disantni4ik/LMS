import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/UseAuth';
import { Button } from '../ui/Button';

export const MainLayout: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
                <Link className="navbar-brand fw-bold" to="/dashboard">
                    LMS System
                </Link>
                <div className="ms-auto d-flex align-items-center text-white">
                    <Button
                        variant="danger"
                        onClick={handleLogout}
                        className="btn-sm"
                        style={{ width: 'auto' }}
                    >
                        Вийти
                    </Button>
                </div>
            </nav>

            <div className="container-fluid flex-grow-1 d-flex p-0">
                <div className="row w-100 m-0">
                    <aside className="col-md-2 bg-white border-end p-3 d-none d-md-block">
                        <ul className="nav flex-column nav-pills">
                            <li className="nav-item mb-2">
                                <Link
                                    to="/dashboard"
                                    className="nav-link text-dark"
                                >
                                    📊 Дашборд
                                </Link>
                            </li>

                            {user?.role === 'admin' && (
                                <li className="nav-item mb-2">
                                    <Link
                                        to="/users"
                                        className="nav-link text-dark"
                                    >
                                        👥 Користувачі
                                    </Link>
                                </li>
                            )}

                            {(user?.role === 'teacher' ||
                                user?.role === 'admin') && (
                                <li className="nav-item mb-2">
                                    <Link
                                        to="/courses/manage"
                                        className="nav-link text-dark"
                                    >
                                        📚 Мої курси
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </aside>

                    <main className="col-md-10 p-4">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
};
