import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/UseAuth';

interface Teacher {
    id: number;
    first_name: string;
    last_name: string;
}

export const CourseEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [teachers, setTeachers] = useState<Teacher[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        teacher_id: '',
    });

    useEffect(() => {
        fetchCourseData();
        if (user?.role === 'admin') {
            fetchTeachers();
        }
    }, [id, user]);

    const fetchCourseData = async () => {
        try {
            const response = await api.get(`/api/courses/${id}`);
            const course = response.data;
            setFormData({
                title: course.title,
                description: course.description,
                teacher_id: course.teacher_id.toString(),
            });
        } catch (err: any) {
            if (err.response && err.response.status === 403) {
                alert('Ви не можете редагувати чужий курс!');
                navigate('/courses/manage');
                return;
            }
            setError('Не вдалося завантажити дані курсу');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await api.get('/api/students');
            const teachersOnly = response.data.filter(
                (u: any) => u.role === 'teacher' || u.role === 'admin',
            );
            setTeachers(teachersOnly);
        } catch (err) {
            console.error('Помилка завантаження викладачів', err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.put(`/api/courses/${id}`, {
                title: formData.title,
                description: formData.description,
                teacher_id: formData.teacher_id
                    ? Number(formData.teacher_id)
                    : undefined,
            });
            alert('Курс успішно оновлено!');
            navigate('/courses/manage');
        } catch (err) {
            alert('Помилка при оновленні курсу');
        }
    };

    if (isLoading)
        return <div className="p-5 text-center">Завантаження...</div>;

    return (
        <div className="container py-4 max-w-md">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Редагування курсу #{id}</h2>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card shadow-sm border-primary">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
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
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-bold">
                                Опис курсу
                            </label>
                            <textarea
                                className="form-control"
                                rows={4}
                                required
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
                            <div className="mb-4">
                                <label className="form-label fw-bold">
                                    Викладач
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

                        <Button type="submit" variant="success">
                            Зберегти зміни
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
