import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum taskStatus {
    pending = 'pending',
    inProgress = 'inProgress',
    blocked = 'blocked',
    inReview = 'inReview',
    beingTested = 'beingTested',
    completed = 'completed'
}

@Entity('tasks')
export class Task {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    taskTitle: string;

    @Column()
    task: string;

    @ManyToOne(() => User, (user) => user.tasks)
    @JoinColumn({ name: "assignTo" })
    assignTo: User;

    @Column({
        type: 'enum',
        enum: taskStatus,
        default: taskStatus.pending
    })
    status: taskStatus;

    @CreateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
    })
    createdAt: Date;
}