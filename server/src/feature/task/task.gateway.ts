import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Task } from '../../domain/entities/task.entity'
import { CreateTaskDto } from '../../domain/dto/createTask.dto'
import { TaskService } from './task.service'


@WebSocketGateway(3002, {
    cors: { origin: '*' },
})
export class TaskGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor(
        @InjectRepository(Task)
        private taskRepo: Repository<Task>,
        private readonly taskService: TaskService
    ) { }
    @WebSocketServer()
    server: Server

    private takeoverCodes = new Map<string, string>()

    async handleConnection(client: Socket) { }

    async handleDisconnect(client: Socket) {

    }

    @SubscribeMessage('create_task')
    async createTask(
        @MessageBody() task : any,
        @ConnectedSocket() client: Socket,
    ) {

        console.log(task)

        const Task = this.taskRepo.create({
            taskTitle:task.task.taskTitle,
            task:task.task.task
        })

        console.log("task is after create",Task)
        await this.taskRepo.save(Task)
        this.server.emit('task_created')

    }

    @SubscribeMessage('update_task')
    async updateTaskStatus(
        @MessageBody() task: any,
        @ConnectedSocket() client: Socket,
    ) {

        console.log(task)

        console.log("wwe",task.taskId,"ee",task.status)
        await this.taskService.updateTaskStatus(task.taskId,task.status)
        this.server.emit('task_updated')

    }


    @SubscribeMessage('assign_task')
    async assidnTask(
        @MessageBody()  assignTask:any,
        @ConnectedSocket() client: Socket,
    ) {

        console.log("task is ",assignTask)
        await this.taskService.assignTask(assignTask.taskId,assignTask.assignTo)
        console.log("comming in this")
        this.server.emit('task_assigned')

    }

}