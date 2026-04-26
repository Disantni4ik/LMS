import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../services/api';

type FormErrors = Record<string, string>;

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student',
    });

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [errors, setErrors] = useState<FormErrors>({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        if (!formData.first_name || !formData.last_name)
            newErrors.name = "Ім'я обов'язкове";
        if (!formData.email.includes('@'))
            newErrors.email = 'Некоректний email';
        if (formData.password.length < 6)
            newErrors.password = 'Пароль має бути від 6 символів';
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Паролі не співпадають';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        try {
            api.post('/auth/register', {
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password,
                email: formData.email,
            });
            console.log('Registered with:', formData);
            navigate('/login');
        } catch (err) {
            setErrors({ global: 'Помилка при реєстрації. Спробуйте пізніше.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow border-0">
                        <div className="card-body p-4">
                            <h2 className="text-center mb-4">Реєстрація</h2>

                            {errors.global && (
                                <div className="alert alert-danger">
                                    {errors.global}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <Input
                                    label="Ім'я"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    error={errors.name}
                                />
                                <Input
                                    label="Прізвище"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    error={errors.name}
                                />
                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    error={errors.email}
                                />
                                <Input
                                    label="Пароль"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    error={errors.password}
                                />
                                <Input
                                    label="Підтвердіть пароль"
                                    name="confirmPassword"
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    error={errors.confirmPassword}
                                />

                                <Button
                                    type="submit"
                                    variant="success"
                                    isLoading={isLoading}
                                    className="mt-3"
                                >
                                    Створити аккаунт
                                </Button>
                            </form>

                            <div className="text-center mt-3">
                                <small>
                                    Вже є аккаунт?{' '}
                                    <Link to="/login">Увійти</Link>
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
