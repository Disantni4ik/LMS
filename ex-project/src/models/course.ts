import type { User } from "./user"

export interface Course {
    id: number,
    title: string,
    description: string
    teacher_id: number,
    created_at: Date,
    students?: User[]
}