import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UserService } from './user.service';

describe('UserService saved recipes', () => {
  let service: UserService;
  let userModel: {
    findOne: jest.Mock;
    findById: jest.Mock;
  };

  beforeEach(async () => {
    userModel = {
      findOne: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken('User'),
          useValue: userModel,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('returns the saved recipe ids for the current user without duplicates', async () => {
    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: 'user-1',
        savedRecipes: ['meal-1', 'meal-2'],
      }),
    });

    await expect(service.getSavedRecipes('user-1')).resolves.toEqual([
      'meal-1',
      'meal-2',
    ]);
  });

  it('adds a recipe once per user and removes it cleanly', async () => {
    const user = {
      _id: 'user-1',
      savedRecipes: ['meal-1'],
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
    };

    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(user),
    });

    await expect(service.addSavedRecipe('user-1', 'meal-2')).resolves.toEqual([
      'meal-1',
      'meal-2',
    ]);
    await expect(service.removeSavedRecipe('user-1', 'meal-1')).resolves.toEqual([
      'meal-2',
    ]);
    await expect(service.removeSavedRecipe('user-1', 'meal-2')).resolves.toEqual(
      [],
    );
  });
});
