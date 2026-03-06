import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Task } from './task.entity';

export enum authRole {
    admin = 'admin',
    user = 'user',
}

@Entity('users')
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    firebase_id: string;

    @Column({ unique: true })
    email: string;

    @Column({
        type: 'enum',
        enum: authRole,
        default: authRole.user
    })
    role: authRole;

    @OneToMany(() => Task, (task) => task.assignTo)
    tasks: Task[];
}
