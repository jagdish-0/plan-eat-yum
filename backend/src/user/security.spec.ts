import { hashPassword, checkPassword, newToken, tokenHash } from './security';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { CreateUserDto } from './createuser.dto';
import { validate } from 'class-validator';
describe('account security', () => {
  it('hashes with independent salts and rejects incorrect or malformed hashes', async () => {
    const hash = await hashPassword('sample-password');
    expect(hash).not.toBe(await hashPassword('sample-password'));
    expect(await checkPassword('sample-password', hash)).toBe(true);
    expect(await checkPassword('wrong', hash)).toBe(false);
    expect(await checkPassword('sample-password', 'plaintext')).toBe(false);
    expect(await checkPassword('sample-password', `scrypt:${'a'.repeat(32)}:${'z'.repeat(128)}`)).toBe(false);
  });
  it('rejects raw user IDs and authenticates a hashed, unexpired session', async () => {
    const token = newToken();
    const model = { findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: 'owner' }) }) };
    const service = new UserService(model as any);
    await expect(service.authenticate('feasto_session=owner')).rejects.toThrow();
    expect(model.findOne).not.toHaveBeenCalled();
    expect(await service.authenticate(`feasto_session=${token}`)).toBe('owner');
    expect(model.findOne.mock.calls[0][0].sessions.$elemMatch.hash).toBe(tokenHash(token));
    expect(model.findOne.mock.calls[0][0].sessions.$elemMatch.expires.$gt).toBeInstanceOf(Date);
    model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    await expect(service.authenticate(`feasto_session=${token}`)).rejects.toThrow();
  });
  it('does not write queued data into a different logged-in account', async () => {
    const service = { authenticate: jest.fn().mockResolvedValue('new-user'), writeWorkspace: jest.fn() };
    const controller = new UserController(service as any);
    await expect(controller.saveWorkspace({}, 'pantry', { ownerId: 'old-user', value: { items: [] } })).rejects.toThrow();
    expect(service.writeWorkspace).not.toHaveBeenCalled();
  });
  it('validates registration payloads and translates unique-index races', async () => {
    const invalidDto = Object.assign(new CreateUserDto(), {
      username: 'no',
      email: 'not-an-email',
      password: 'short',
    });
    expect(await validate(invalidDto)).not.toHaveLength(0);

    const model: any = jest.fn().mockImplementation(() => ({
      save: jest.fn().mockRejectedValue({ code: 11000, keyPattern: { email: 1 } }),
    }));
    model.findOne = jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    const service = new UserService(model);
    await expect(service.createUser('valid_user', 'avalidpassword1', 'user@example.com'))
      .rejects.toThrow('Email is already registered');
  });
  it('revokes sessions by token hash during logout', async () => {
    const token = newToken();
    const model = { updateMany: jest.fn().mockResolvedValue({ modifiedCount: 1 }) };
    const service = new UserService(model as any);
    await service.logout(`feasto_session=${token}`);
    expect(model.updateMany).toHaveBeenCalledWith(
      { 'sessions.hash': tokenHash(token) },
      { $pull: { sessions: { hash: tokenHash(token) } } },
    );
  });
  it('accepts only matching credentials and never includes password hashes in the response', async () => {
    const passwordHash = await hashPassword('validpassword1');
    const userModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: 'user-1',
          username: 'valid_user',
          email: 'user@example.com',
          password: passwordHash,
          savedRecipes: ['recipe-1'],
        }),
      }),
    };
    const service = new UserService(userModel as any);

    await expect(service.validateUser('valid_user', 'wrongpassword1'))
      .rejects.toThrow('Invalid username or password');
    await expect(service.validateUser('valid_user', 'validpassword1'))
      .resolves.toEqual({
        id: 'user-1',
        username: 'valid_user',
        email: 'user@example.com',
        savedRecipes: ['recipe-1'],
      });
  });
});
