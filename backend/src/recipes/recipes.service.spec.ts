import { Test, TestingModule } from '@nestjs/testing';
import { RecipesService } from './recipes.service';
import { getModelToken } from '@nestjs/mongoose';

describe('RecipesService', () => {
  let service: RecipesService;
  const recipeModel = { findOne: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RecipesService, { provide: getModelToken('Recipe'), useValue: recipeModel }],
    }).compile();

    service = module.get<RecipesService>(RecipesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  it('returns an empty list for a blank search without a network request', async () => {
    await expect(service.search('  ')).resolves.toEqual([]);
  });
  it('uses fresh cached recipe details', async () => {
    const cached = { mealId: '123', name: 'Lentil soup', category: 'Vegetarian', dietType: 'Vegetarian', ingredients: ['lentils'], cachedAt: new Date() };
    recipeModel.findOne.mockResolvedValue({ ...cached, toObject: () => cached });
    await expect(service.findById('123')).resolves.toMatchObject({ mealId: '123', name: 'Lentil soup' });
    expect(recipeModel.findOne).toHaveBeenCalledWith({ mealId: '123' });
  });
});
