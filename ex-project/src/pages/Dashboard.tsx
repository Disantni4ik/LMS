import { useAuth } from '../hooks/UseAuth';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Course {
    id: number;
    title: string;
    description: string;
    teacher_id: number;
}

export const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [studentCount, setStudentCount] = useState(0);
    const [courses, setCourses] = useState<Course[]>([]);

    useEffect(() => {
        if (!user) return;

        setCourses([]);

        if (user.role === 'admin') {
            api.get('/api/students').then((res) => {
                setStudentCount(res.data.length);
            });
            api.get('/api/courses').then((res) => {
                setCourses(res.data);
            });
        } else {
            api.get('/api/courses').then((res) => {
                setCourses(res.data);
            });
        }
    }, [user]);

    const renderRoleContent = () => {
        switch (user?.role) {
            case 'admin':
                return (
                    <div className="row g-4">
                        <div className="col-md-4">
                            <div className="card h-100 border-primary">
                                <div className="card-body">
                                    <h5 className="card-title text-primary">
                                        Користувачі
                                    </h5>
                                    <p className="card-text fs-2 fw-bold">
                                        {studentCount}
                                    </p>
                                    <Button
                                        variant="outline-primary"
                                        onClick={() => navigate('/users')}
                                    >
                                        Керувати користувачами
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card h-100 border-success">
                                <div className="card-body">
                                    <h5 className="card-title text-success">
                                        Активні курси
                                    </h5>
                                    <p className="card-text fs-2 fw-bold">
                                        {courses.length}
                                    </p>
                                    <Button
                                        variant="outline-success"
                                        onClick={() =>
                                            navigate('/courses/manage')
                                        }
                                    >
                                        Керувати курсами
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'teacher': {
                const myCourses = courses.filter(
                    (c) => c.teacher_id === user.id,
                );

                return (
                    <div className="row g-4">
                        <div className="col-md-6">
                            <div className="card shadow-sm">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="card-title mb-0">
                                            Мої курси
                                        </h5>
                                        <span className="badge bg-primary">
                                            {myCourses.length}
                                        </span>
                                    </div>

                                    {myCourses.length === 0 ? (
                                        <p className="text-muted mb-4">
                                            У вас ще немає створених курсів.
                                        </p>
                                    ) : (
                                        <ul className="list-group list-group-flush mb-4">
                                            {myCourses
                                                .slice(0, 5)
                                                .map((course) => (
                                                    <li
                                                        key={course.id}
                                                        className="list-group-item px-0 d-flex justify-content-between align-items-center"
                                                    >
                                                        <span className="fw-medium text-truncate me-3">
                                                            {course.title}
                                                        </span>
                                                        <button
                                                            className="btn btn-sm btn-outline-secondary text-nowrap"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/courses/${course.id}`,
                                                                )
                                                            }
                                                        >
                                                            Деталі
                                                        </button>
                                                    </li>
                                                ))}
                                        </ul>
                                    )}

                                    <Button
                                        variant="primary"
                                        onClick={() =>
                                            navigate('/courses/manage')
                                        }
                                    >
                                        Перейти до управління курсами
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }

            case 'student':
            default:
                return (
                    <div>
                        <h4 className="mb-4">Моє навчання</h4>

                        {courses.length === 0 ? (
                            <div className="card bg-light border-dashed">
                                <div className="card-body text-center py-5">
                                    <p className="text-muted mb-0">
                                        Ви ще не записані на жоден курс.
                                        Зверніться до викладача.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="row g-4">
                                {courses.map((course) => (
                                    <div
                                        className="col-12 col-md-6 col-lg-4"
                                        key={course.id}
                                    >
                                        <div className="card h-100 shadow-sm border-0 border-top border-primary border-3">
                                            <div className="card-body d-flex flex-column">
                                                <h5 className="card-title mb-2">
                                                    {course.title}
                                                </h5>
                                                <p className="card-text text-muted small mb-4 flex-grow-1">
                                                    {course.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="container py-4">
            <header className="mb-5 d-flex justify-content-between align-items-center">
                <div>
                    <h1 className="h2">Вітаємо, {user?.first_name}!</h1>
                    <p className="text-muted mb-0">
                        Роль:{' '}
                        <span className="badge bg-secondary text-capitalize">
                            {user?.role}
                        </span>
                    </p>
                </div>
                <div className="text-end d-none d-sm-block">
                    <p className="mb-0 fw-bold">
                        {new Date().toLocaleDateString('uk-UA')}
                    </p>
                    <small className="text-muted">LMS Dashboard v1.0</small>
                </div>
            </header>

            <section>{renderRoleContent()}</section>
        </div>
    );
};
