import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from '../../domain/dto/createUser.dto';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async registerUser( @Res({ passthrough: true }) res: Response, @Body() dto: CreateAuthDto) {
    
    const response = await this.authService.registerUser(dto);

    res.cookie('token', dto.token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60,
    });

    return response;
  }

  @Post('login')
  async loginUser(
    @Body() dto: CreateAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this.authService.loginUser(dto);

    res.cookie('token', dto.token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60,
    });

    return response;
  }

   @Post('google-login')
    async googleLoginUser(@Body() dto: CreateAuthDto, @Res({ passthrough: true }) res: Response) {
      const response = await this.authService.googleLoginUser(dto);
      
      res.cookie('token', dto.token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60,
      });
      return response;
    }

    @Get('Users')
    async getAllUser(){
      return await this.authService.getAllUser()
    }
}