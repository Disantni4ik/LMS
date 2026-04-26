import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/UseAuth';

interface Course {
    id: number;
    title: string;
    description: string;
    teacher_id: number;
}

interface Teacher {
    id: number;
    first_name: string;
    last_name: string;
}

export const CourseManager: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState<Course[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState<string>('');

    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        teacher_id: '',
    });

    useEffect(() => {
        fetchCourses();
        if (user?.role === 'admin') {
            fetchTeachers();
        }
    }, [user]);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/api/courses');
            setCourses(response.data);
        } catch (err) {
            setError('Не вдалося завантажити курси.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await api.get('/api/students');
            const teachersOnly = response.data.filter(
                (u: any) => u.role === 'teacher',
            );
            setTeachers(teachersOnly);
        } catch (err) {
            console.error('Не вдалося завантажити викладачів', err);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Видалити курс?')) {
            try {
                await api.delete(`/api/courses/${id}`);
                setCourses(courses.filter((course) => course.id !== id));
            } catch (err) {
                alert('Помилка при видаленні.');
            }
        }
    };

    const handleSubmitCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post('/api/courses', {
                title: formData.title,
                description: formData.description,
                teacher_id: formData.teacher_id
                    ? Number(formData.teacher_id)
                    : undefined,
            });

            setCourses(courses.concat([response.data]));
            setIsCreating(false);
            setFormData({ title: '', description: '', teacher_id: '' });
        } catch (err) {
            alert('Помилка при створенні курсу.');
        }
    };

    const displayedCourses = courses.filter((course) => {
        if (user?.role === 'teacher') {
            if (course.teacher_id !== user?.id) {
                return false;
            }
        }

        if (user?.role === 'admin' && searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                course.title.toLowerCase().includes(query) ||
                course.description.toLowerCase().includes(query)
            );
        }

        return true;
    });

    if (isLoading) return <div>Завантаження...</div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Управління курсами</h2>
                {!isCreating && (
                    <Button
                        variant="primary"
                        style={{ width: 'auto' }}
                        onClick={() => setIsCreating(true)}
                    >
                        + Створити курс
                    </Button>
                )}
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {user?.role === 'admin' && !isCreating && (
                <div className="mb-4">
                    <Input
                        type="text"
                        placeholder="Пошук курсів за назвою або описом..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            )}

            {isCreating && (
                <div className="card shadow-sm mb-4 border-primary">
                    <div className="card-body">
                        <h5 className="card-title mb-3">Новий курс</h5>
                        <form onSubmit={handleSubmitCreate}>
                            <Input
                                label="Назва курсу"
                                required
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData(
                                        Object.assign({}, formData, {
                                            title: e.target.value,
                                        }),
                                    )
                                }
                            />
                            <div className="mb-3">
                                <label className="form-label fw-bold">
                                    Опис курсу
                                </label>
                                <textarea
                                    className="form-control"
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData(
                                            Object.assign({}, formData, {
                                                description: e.target.value,
                                            }),
                                        )
                                    }
                                />
                            </div>

                            {user?.role === 'admin' && (
                                <div className="mb-3">
                                    <label className="form-label fw-bold">
                                        Призначити викладача
                                    </label>
                                    <select
                                        className="form-select"
                                        required
                                        value={formData.teacher_id}
                                        onChange={(e) =>
                                            setFormData(
                                                Object.assign({}, formData, {
                                                    teacher_id: e.target.value,
                                                }),
                                            )
                                        }
                                    >
                                        <option value="">
                                            -- Оберіть викладача --
                                        </option>
                                        {teachers.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.first_name} {t.last_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="d-flex gap-2 mt-3">
                                <Button
                                    type="submit"
                                    variant="success"
                                    style={{ width: 'auto' }}
                                >
                                    Зберегти
                                </Button>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    style={{ width: 'auto' }}
                                    onClick={() => setIsCreating(false)}
                                >
                                    Скасувати
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="row g-4">
                {displayedCourses.length === 0 ? (
                    <div className="col-12 text-center text-muted py-5">
                        Курсів не знайдено
                    </div>
                ) : (
                    displayedCourses.map((course) => (
                        <div className="col-md-4" key={course.id}>
                            <div className="card h-100 shadow-sm">
                                <div className="card-body">
                                    <h5 className="card-title">
                                        {course.title}
                                    </h5>
                                    <p className="card-text text-muted">
                                        {course.description}
                                    </p>
                                </div>
                                <div className="card-footer bg-white border-top-0 d-flex justify-content-between">
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() =>
                                            navigate(`/courses/${course.id}`)
                                        }
                                    >
                                        Студенти
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-warning"
                                        onClick={() =>
                                            navigate(
                                                `/courses/edit/${course.id}`,
                                            )
                                        }
                                    >
                                        Редагувати
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleDelete(course.id)}
                                    >
                                        Видалити
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
