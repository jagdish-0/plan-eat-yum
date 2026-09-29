import { hashPassword, checkPassword, newToken, tokenHash } from './security';
import { UserService } from './user.service';
import { UserController } from './user.controller';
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
});
