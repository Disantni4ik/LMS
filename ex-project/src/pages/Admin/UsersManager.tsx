import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigate } from 'react-router-dom';

interface UserData {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
}

export const UsersManager: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        role: 'student',
    });

    const navigate = useNavigate();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get('/api/students');
            setUsers(response.data);
        } catch (err) {
            setError('Не вдалося завантажити список користувачів');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        const isConfirmed = window.confirm(
            'Ви впевнені, що хочете видалити цього користувача? Цю дію неможливо скасувати.',
        );

        if (isConfirmed) {
            try {
                await api.delete(`/api/students/${id}`);
                setUsers(users.filter((user) => user.id !== id));
            } catch (err) {
                alert('Помилка при видаленні користувача');
            }
        }
    };

    const handleSubmitCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/register', {
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
            });

            setUsers(users.concat([response.data]));

            setIsCreating(false);
            setFormData({
                first_name: '',
                last_name: '',
                email: '',
                password: '',
                role: 'student',
            });
        } catch (err) {
            alert(
                'Помилка при створенні користувача. Можливо, такий email вже існує.',
            );
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center my-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Завантаження...</span>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Управління користувачами</h2>
                {!isCreating && (
                    <Button
                        variant="success"
                        style={{ width: 'auto' }}
                        onClick={() => setIsCreating(true)}
                    >
                        + Додати користувача
                    </Button>
                )}
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {isCreating && (
                <div className="card shadow-sm mb-4 border-success">
                    <div className="card-body">
                        <h5 className="card-title mb-3">Новий користувач</h5>
                        <form onSubmit={handleSubmitCreate}>
                            <div className="row">
                                <div className="col-md-6">
                                    <Input
                                        label="Ім'я"
                                        required
                                        value={formData.first_name}
                                        onChange={(e) =>
                                            setFormData(
                                                Object.assign({}, formData, {
                                                    first_name: e.target.value,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Input
                                        label="Прізвище"
                                        required
                                        value={formData.last_name}
                                        onChange={(e) =>
                                            setFormData(
                                                Object.assign({}, formData, {
                                                    last_name: e.target.value,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-6">
                                    <Input
                                        label="Email"
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData(
                                                Object.assign({}, formData, {
                                                    email: e.target.value,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Input
                                        label="Тимчасовий пароль"
                                        type="text"
                                        required
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData(
                                                Object.assign({}, formData, {
                                                    password: e.target.value,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-bold">
                                    Роль
                                </label>
                                <select
                                    className="form-select"
                                    value={formData.role}
                                    onChange={(e) =>
                                        setFormData(
                                            Object.assign({}, formData, {
                                                role: e.target.value,
                                            }),
                                        )
                                    }
                                >
                                    <option value="student">Студент</option>
                                    <option value="teacher">Викладач</option>
                                    <option value="admin">Адміністратор</option>
                                </select>
                            </div>

                            <div className="d-flex gap-2 mt-4">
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

            <div className="card shadow-sm">
                <div className="card-body p-0">
                    <table className="table table-hover mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Ім'я</th>
                                <th>Прізвище</th>
                                <th>Email</th>
                                <th>Роль</th>
                                <th className="text-end">Дії</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center py-4 text-muted"
                                    >
                                        Користувачів не знайдено
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.first_name}</td>
                                        <td>{user.last_name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span
                                                className={`badge ${user.role === 'admin' ? 'bg-danger' : user.role === 'teacher' ? 'bg-success' : 'bg-secondary'}`}
                                            >
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                onClick={() =>
                                                    navigate(
                                                        `/users/edit/${user.id}`,
                                                    )
                                                }
                                            >
                                                Редагувати
                                            </button>
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() =>
                                                    handleDelete(user.id)
                                                }
                                            >
                                                Видалити
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
