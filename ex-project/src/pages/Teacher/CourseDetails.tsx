import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/UseAuth';

interface Student {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
}

interface Teacher {
    id: number;
    first_name: string;
    last_name: string;
}

interface Course {
    id: number;
    title: string;
    description: string;
    teacher_id: number;
}

export const CourseDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth(); // Отримуємо поточного користувача (адмін/вчитель)

    const [course, setCourse] = useState<Course | null>(null);
    const [enrolledStudents, setEnrolledStudents] = useState<Student[]>([]);
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);

    const [selectedStudentId, setSelectedStudentId] = useState<string>('');
    const [newTeacherId, setNewTeacherId] = useState<string>('');

    const [isLoading, setIsLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const courseRes = await api.get(`/api/courses/${id}`);
            setCourse(courseRes.data);
            setNewTeacherId(courseRes.data.teacher_id.toString());

            const enrolledRes = await api.get(`/api/courses/${id}/students`);
            setEnrolledStudents(enrolledRes.data);

            const allUsersRes = await api.get('/api/students');
            const studentsOnly = allUsersRes.data.filter(
                (u: any) => u.role === 'student',
            );
            setAllStudents(studentsOnly);

            const teachersOnly = allUsersRes.data.filter(
                (u: any) => u.role === 'teacher' || u.role === 'admin',
            );
            setTeachers(teachersOnly);
        } catch (err: any) {
            if (err.response && err.response.status === 403) {
                alert('У вас немає доступу до цього курсу!');
                navigate('/courses/manage');
                return;
            }
            console.error(err);
            alert('Помилка завантаження даних');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStudent = async () => {
        if (!selectedStudentId) return;
        try {
            await api.post(`/api/courses/${id}/students`, {
                student_id: Number(selectedStudentId),
            });
            fetchData();
            setSelectedStudentId('');
        } catch (err) {
            alert('Помилка при додаванні студента');
        }
    };

    const handleRemoveStudent = async (studentId: number) => {
        if (!window.confirm('Видалити студента з курсу?')) return;
        try {
            await api.delete(`/api/courses/${id}/students/${studentId}`);
            setEnrolledStudents(
                enrolledStudents.filter((s) => s.id !== studentId),
            );
        } catch (err) {
            alert('Помилка при видаленні');
        }
    };

    const handleChangeTeacher = async () => {
        if (!course || !newTeacherId) return;
        try {
            await api.put(`/api/courses/${id}`, {
                title: course.title,
                description: course.description,
                teacher_id: Number(newTeacherId),
            });
            alert('Викладача успішно змінено');
            fetchData();
        } catch (err) {
            alert('Помилка при зміні викладача');
        }
    };

    const availableStudents = allStudents.filter(
        (student) =>
            !enrolledStudents.some((enrolled) => enrolled.id === student.id),
    );

    if (isLoading || !course)
        return (
            <div className="p-5 text-center">Завантаження деталей курсу...</div>
        );

    return (
        <div className="container py-4">
            <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                    <h2 className="mb-1">{course.title}</h2>
                    <p className="text-muted">{course.description}</p>
                </div>
            </div>

            <div className="row">
                <div className="col-md-4">
                    {user?.role === 'admin' && (
                        <div className="card shadow-sm mb-4 border-warning">
                            <div className="card-body">
                                <h5 className="card-title text-warning">
                                    Призначений викладач
                                </h5>
                                <p className="small text-muted">
                                    Ви можете змінити відповідального за цей
                                    курс
                                </p>
                                <select
                                    className="form-select mb-3"
                                    value={newTeacherId}
                                    onChange={(e) =>
                                        setNewTeacherId(e.target.value)
                                    }
                                >
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.first_name} {t.last_name}
                                        </option>
                                    ))}
                                </select>
                                <Button
                                    variant="warning"
                                    onClick={handleChangeTeacher}
                                    disabled={
                                        newTeacherId ===
                                        course.teacher_id.toString()
                                    }
                                >
                                    Оновити викладача
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <h5 className="card-title">Зарахувати студента</h5>
                            <select
                                className="form-select mb-3"
                                value={selectedStudentId}
                                onChange={(e) =>
                                    setSelectedStudentId(e.target.value)
                                }
                            >
                                <option value="">-- Оберіть студента --</option>
                                {availableStudents.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.first_name} {s.last_name}
                                    </option>
                                ))}
                            </select>
                            <Button
                                variant="success"
                                onClick={handleAddStudent}
                                disabled={!selectedStudentId}
                            >
                                Додати до курсу
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="col-md-8">
                    <div className="card shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0">
                                Зараховані студенти ({enrolledStudents.length})
                            </h5>
                        </div>
                        <div className="card-body p-0">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Студент</th>
                                        <th>Email</th>
                                        <th className="text-end">Дії</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {enrolledStudents.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="text-center py-5 text-muted"
                                            >
                                                На цьому курсі ще немає жодного
                                                студента
                                            </td>
                                        </tr>
                                    ) : (
                                        enrolledStudents.map((student) => (
                                            <tr key={student.id}>
                                                <td>{student.id}</td>
                                                <td>
                                                    {student.first_name}{' '}
                                                    {student.last_name}
                                                </td>
                                                <td>{student.email}</td>
                                                <td className="text-end">
                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() =>
                                                            handleRemoveStudent(
                                                                student.id,
                                                            )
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
            </div>
        </div>
    );
};
