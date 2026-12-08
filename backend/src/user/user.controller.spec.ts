import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UnauthorizedException } from '@nestjs/common';

describe('UserController', () => {
  let controller: UserController;
  let userService: {
    authenticate: jest.Mock;
    createUser: jest.Mock;
    session: jest.Mock;
    validateUser: jest.Mock;
    logout: jest.Mock;
  };

  beforeEach(async () => {
    userService = {
      authenticate: jest.fn().mockRejectedValue(new UnauthorizedException()),
      createUser: jest.fn(),
      session: jest.fn(),
      validateUser: jest.fn(),
      logout: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userService }],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  it('rejects saved-recipe requests without authentication headers', async () => {
    await expect(controller.getSavedRecipes({})).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('rejects invalid signup data before creating an account', async () => {
    await expect(controller.signup(
      { username: 'no', password: 'short', email: 'invalid' },
      { cookie: jest.fn() } as any,
    )).rejects.toThrow('Invalid request data');
    expect(userService.createUser).not.toHaveBeenCalled();
  });
  it('creates, sets, and clears an HttpOnly session cookie across account actions', async () => {
    const user = { id: 'user-1', username: 'valid_user', email: 'user@example.com' };
    const token = 'a'.repeat(64);
    const response = { cookie: jest.fn() };
    userService.createUser.mockResolvedValue(user);
    userService.validateUser.mockResolvedValue(user);
    userService.session.mockResolvedValue(token);

    await expect(controller.signup(
      { username: 'valid_user', email: 'user@example.com', password: 'validpassword1' },
      response as any,
    )).resolves.toEqual({ user });
    expect(response.cookie).toHaveBeenLastCalledWith('feasto_session', token, expect.objectContaining({
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 86400000,
    }));

    await controller.login({ username: 'valid_user', password: 'validpassword1' }, response as any);
    expect(userService.validateUser).toHaveBeenCalledWith('valid_user', 'validpassword1');
    await controller.logout({ cookie: `feasto_session=${token}` }, response as any);
    expect(userService.logout).toHaveBeenCalledWith(`feasto_session=${token}`);
    expect(response.cookie).toHaveBeenLastCalledWith('feasto_session', '', expect.objectContaining({ maxAge: 0 }));
  });
});
