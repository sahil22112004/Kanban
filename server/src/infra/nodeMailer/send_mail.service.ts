import { Injectable } from '@nestjs/common'
import { MailerService } from '@nestjs-modules/mailer'

@Injectable()
export class SendMailService {
    constructor(private readonly mailerService: MailerService) { }

    async sendTaskAssignedEmail(
        email: string,
        userName: string,
        taskTitle: string,
        task:string,
        taskStatus: string
    ) {
        await this.mailerService.sendMail({
            to: email,
            subject: 'New Task Assigned',
            text: `Hello ${userName},

You have been assigned a new task.

Task Title: ${taskTitle}
Task : ${task}
Status: ${taskStatus}

Please login to the Kanban board and start working on it.`,
        })
    }
}

