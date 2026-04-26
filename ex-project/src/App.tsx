import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './router/ProtectedRoute';

import { LoginPage } from './pages/Auth/Login.tsx';
import { RegisterPage } from './pages/Auth/Register.tsx';
import { Dashboard } from './pages/Dashboard';
import { MainLayout } from './components/layouts/MainLayout.tsx';
import { UsersManager } from './pages/Admin/UsersManager.tsx';
import { CourseManager } from './pages/Teacher/CoursesManager.tsx';
import { CourseDetails } from './pages/Teacher/CourseDetails.tsx';
import { UserEdit } from './pages/Admin/UserEdit.tsx';
import { CourseEdit } from './pages/Teacher/CourseEdit.tsx';

export const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route element={<MainLayout />}>
                    <Route element={<ProtectedRoute allowedRoles={null} />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/profile" element={<div>Профіль</div>} />
                        <Route
                            path="/courses"
                            element={<div>Список курсів</div>}
                        />
                    </Route>

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={['teacher', 'admin']}
                            />
                        }
                    >
                        <Route
                            path="/courses/manage"
                            element={<CourseManager />}
                        />
                        <Route
                            path="/courses/manage"
                            element={<CourseManager />}
                        />
                        <Route
                            path="/courses/:id"
                            element={<CourseDetails />}
                        />
                        <Route
                            path="/courses/edit/:id"
                            element={<CourseEdit />}
                        />
                    </Route>

                    <Route
                        element={<ProtectedRoute allowedRoles={['admin']} />}
                    >
                        <Route path="/users" element={<UsersManager />} />
                        <Route path="/users/edit/:id" element={<UserEdit />} />
                    </Route>

                    <Route
                        path="*"
                        element={<Navigate to="/dashboard" replace />}
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};
