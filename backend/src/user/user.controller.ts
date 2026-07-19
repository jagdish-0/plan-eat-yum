import { Body, Controller, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './createuser.dto';

@Controller('users') // Use plural for REST
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('signup')
  async signup(@Body() createUserDto: CreateUserDto) {
    try {
      const user = await this.userService.createUser(
        createUserDto.username,
        createUserDto.password,
        createUserDto.email,
      );
      return { message: 'User created successfully', user };
    } catch (error: any) {
      return { error: error.message };
    }
  }

  @Post('login')
  async login(@Body() loginDto: { username: string; password: string }) {
    try {
      return await this.userService.validateUser(
        loginDto.username,
        loginDto.password,
      );
    } catch (error) {
      throw error; // Rethrow so NestJS can handle it
    }
  }
}
