import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const UserEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
    });

    useEffect(() => {
        fetchUserData();
    }, [id]);

    const fetchUserData = async () => {
        try {
            const response = await api.get(`/api/students/${id}`);
            const user = response.data;
            setFormData({
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
            });
        } catch (err) {
            setError('Не вдалося завантажити дані користувача');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.put(`/api/students/${id}`, {
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
            });
            alert('Користувача успішно оновлено!');
            navigate('/students');
        } catch (err) {
            alert('Помилка при оновленні користувача');
        }
    };

    if (isLoading)
        return <div className="p-5 text-center">Завантаження...</div>;

    return (
        <div className="container py-4 max-w-md">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Редагування користувача #{id}</h2>
                <Button
                    variant="secondary"
                    style={{ width: 'auto' }}
                    onClick={() => navigate('/students')}
                >
                    Назад до списку
                </Button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card shadow-sm border-success">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-3">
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

                        <div className="row mb-4">
                            <div className="col-md-12">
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
                        </div>

                        <Button type="submit" variant="success">
                            Зберегти зміни
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
