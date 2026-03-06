import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from '../../domain/entities/task.entity';
import { TaskGateway } from './task.gateway';
import { User } from '../../domain/entities/user.entity';
import { SendMailService } from '../../infra/nodeMailer/send_mail.service';

@Module({
  imports: [TypeOrmModule.forFeature([Task,User])],
  controllers: [TaskController],
  providers: [TaskService , TaskGateway ,SendMailService],
})
export class TaskModule {}
