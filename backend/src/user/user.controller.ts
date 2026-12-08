import { BadRequestException, Body, Controller, Delete, Get, Headers, Param, Post, Put, Res, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { validate } from 'class-validator';
import { UserService } from './user.service';
import { CreateUserDto, LoginUserDto } from './createuser.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  private async validateDto<T extends object>(Dto: new () => T, input: unknown): Promise<T> {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new BadRequestException('Invalid request data');
    }
    const dto = Object.assign(new Dto(), input);
    if ((await validate(dto, { whitelist: true, forbidNonWhitelisted: true })).length) {
      throw new BadRequestException('Invalid request data');
    }
    return dto;
  }
  private user(headers: Record<string, any>) { return this.userService.authenticate(headers.cookie || ''); }
  private cookie(response: Response, token: string, clear = false) {
    response.cookie('feasto_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: clear ? 0 : 7 * 86400000,
    });
  }
  @Post('signup')
  async signup(@Body() dto: CreateUserDto, @Res({ passthrough: true }) response: Response) {
    const input = await this.validateDto(CreateUserDto, dto);
    const user = await this.userService.createUser(input.username, input.password, input.email);
    this.cookie(response, await this.userService.session(user.id));
    return { user };
  }
  @Post('login')
  async login(@Body() dto: LoginUserDto, @Res({ passthrough: true }) response: Response) {
    const input = await this.validateDto(LoginUserDto, dto);
    const user = await this.userService.validateUser(input.username, input.password);
    this.cookie(response, await this.userService.session(user.id));
    return { user };
  }
  @Post('logout')
  async logout(@Headers() headers: Record<string, any>, @Res({ passthrough: true }) response: Response) {
    await this.userService.logout(headers.cookie || '');
    this.cookie(response, '', true);
    return { success: true };
  }
  @Get('profile')
  async profile(@Headers() headers: Record<string, any>) { return this.userService.profile(await this.user(headers)); }
  @Get('me/workspace/:section')
  async workspace(@Headers() headers: Record<string, any>, @Param('section') section: string) { return this.userService.readWorkspace(await this.user(headers), section); }
  @Put('me/workspace/:section')
  async saveWorkspace(@Headers() headers: Record<string, any>, @Param('section') section: string, @Body() body: { value: unknown; ownerId: string }) {
    const id = await this.user(headers);
    if (!body || typeof body !== 'object' || body.ownerId !== id) throw new UnauthorizedException('Account changed. Refresh before saving.');
    return this.userService.writeWorkspace(id, section, body.value);
  }
  @Get('me/saved-recipes')
  async getSavedRecipes(@Headers() headers: Record<string, any>) { return this.userService.getSavedRecipes(await this.user(headers)); }
  @Post('me/saved-recipes/:mealId')
  async addSavedRecipe(@Headers() headers: Record<string, any>, @Param('mealId') mealId: string) { return this.userService.addSavedRecipe(await this.user(headers), mealId); }
  @Delete('me/saved-recipes/:mealId')
  async removeSavedRecipe(@Headers() headers: Record<string, any>, @Param('mealId') mealId: string) { return this.userService.removeSavedRecipe(await this.user(headers), mealId); }
}
