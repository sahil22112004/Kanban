import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { authRole, User } from '../../domain/entities/user.entity';
import { Not, Repository } from 'typeorm';
import { CreateAuthDto } from '../../domain/dto/createUser.dto';
import { adminAuth } from '../../infra/firebase/firebaseAdmin';


@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private userRepository: Repository<User>,
    ) { }


    async registerUser(dto: CreateAuthDto) {
        const { email, firebase_id } = dto
        const existing = await this.userRepository.findOne({ where: { firebase_id: firebase_id } })
        console.log(existing)
        if (existing) {
            throw new HttpException('user already existed', 404);
        }

        const User = this.userRepository.create({
            firebase_id,
            email
        })
        const userInfo = await this.userRepository.save(User)
        return { message: 'user register successfully', user: userInfo };
    }

    async loginUser(dto: CreateAuthDto) {
        const { email, token } = dto
        console.log("email is ", email)
        const decodedToken = await adminAuth.verifyIdToken(token);
        if (decodedToken.email !== email) {
            throw new HttpException('token do not match the given email', 404);
        }
        const existing = await this.userRepository.findOne({ where: { email: email } })
        console.log("", existing)

        if (!existing) {
            throw new HttpException('invalid credential', 404);
        }
        return { message: 'login successfully', user: existing };
    }

    async googleLoginUser(dto: CreateAuthDto) {
        const { email, firebase_id, token } = dto
        const decodedToken = await adminAuth.verifyIdToken(token);
        if (decodedToken.email !== email) {
            throw new HttpException('token do not match the given email', 404);
        }
        const existing = await this.userRepository.findOne({ where: { firebase_id: firebase_id } })
        console.log(existing)
        if (existing) {
            return { message: 'login successfully', user: existing }
        }
        const User = this.userRepository.create({
            firebase_id,
            email
        })
        const userInfo = await this.userRepository.save(User)
        return { message: 'user register successfully', user: userInfo };
    }

    async getAllUser() {
        const User = await this.userRepository.find({
            where: {
                role: Not(authRole.admin) 
            }
        });
        return User
    }
}
