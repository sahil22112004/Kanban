import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from "dotenv";
import { User } from './domain/entities/user.entity';
import { AuthModule } from './feature/auth/auth.module';
import { TaskModule } from './feature/task/task.module';
import { Task } from './domain/entities/task.entity';
import { SendMailModule } from './infra/nodeMailer/sendMailModule';
config();


@Module({
  imports: [TypeOrmModule.forRoot({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    entities: [User,Task],
    synchronize: false,
  }),
    AuthModule,
    TaskModule,
  SendMailModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
