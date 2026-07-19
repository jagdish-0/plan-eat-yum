import { Controller, Get, Param, Query } from '@nestjs/common';
import { RecipesService } from './recipes.service';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get('search')
  search(@Query('q') q: string) {
    return this.recipesService.search(q || '');
  }

  @Get('categories')
  getCategories() {
    return this.recipesService.getCategories();
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: string) {
    return this.recipesService.findByCategory(category);
  }

  @Get('area/:area')
  findByArea(@Param('area') area: string, @Query('limit') limit?: string) {
    const parsedLimit = Number(limit);
    return this.recipesService.findByArea(
      area,
      Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 24,
    );
  }

  @Get('random')
  getRandom() {
    return this.recipesService.getRandom();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.recipesService.findById(id);
  }
}

