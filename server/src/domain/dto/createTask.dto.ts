import {  IsString} from 'class-validator';


export class CreateTaskDto {

    @IsString({message:'firebase id enter only string'})
    taskTitle:string

    @IsString({message:'token enter only string'})
    task:string

}