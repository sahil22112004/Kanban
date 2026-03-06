import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task, taskStatus } from '../../domain/entities/task.entity';
import { Repository } from 'typeorm';
import { User } from '../../domain/entities/user.entity';
import { SendMailService } from '../../infra/nodeMailer/send_mail.service';

type TaskGroup = {
    pending: Task[];
    inProgress: Task[];
    blocked: Task[];
    inReview: Task[];
    beingTested: Task[];
    completed: Task[];
};

@Injectable()
export class TaskService {
    constructor(
        @InjectRepository(Task)
        private taskRepo: Repository<Task>,
        @InjectRepository(User) private userRepo: Repository<User>,
        private mailService: SendMailService
    ) { }

    async getAllTask(): Promise<TaskGroup> {
        const tasks = await this.taskRepo.find({
            relations: ['assignTo']
        });


        const allTask: TaskGroup = {
            pending: [],
            inProgress: [],
            blocked: [],
            inReview: [],
            beingTested: [],
            completed: [],
        };

        tasks.forEach((task) => {
            if (task.status === taskStatus.pending) {
                allTask.pending.push(task);
            }

            if (task.status === taskStatus.inProgress) {
                allTask.inProgress.push(task);
            }

            if (task.status === taskStatus.blocked) {
                allTask.blocked.push(task);
            }

            if (task.status === taskStatus.inReview) {
                allTask.inReview.push(task);
            }

            if (task.status === taskStatus.beingTested) {
                allTask.beingTested.push(task);
            }

            if (task.status === taskStatus.completed) {
                allTask.completed.push(task);
            }
        });

        return allTask;
    }

    async updateTaskStatus(taskid: any, status: taskStatus) {
        const Task = await this.taskRepo.findOne({ where: { id: taskid } })
        if (!Task) {
            throw new HttpException('task not found', 404);
        }
        Task.status = status
        await this.taskRepo.save(Task)

        return { message: 'task status updated successfully', task: Task }

    }


    async assignTask(taskid: number, firebaseId: string) {

        const task = await this.taskRepo.findOne({ where: { id: taskid } })

        if (!task) {
            throw new HttpException('task not found', 404)
        }

        const user = await this.userRepo.findOne({
            where: { firebase_id: firebaseId }
        })

        if (!user) {
            throw new HttpException('user not found', 404)
        }

        console.log("user is ", user)

        task.assignTo = user

        const afterAssign = await this.taskRepo.save(task)

        await this.mailService.sendTaskAssignedEmail(
            task.assignTo.email,
            task.assignTo.email,
            task.taskTitle,
            task.task,
            task.status
        );

        return {
            message: 'task assigned successfully',
            task: afterAssign
        }
    }

}

