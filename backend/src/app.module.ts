import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { ProductsModule } from './products/products.module';
import { RecipesModule } from './recipes/recipes.module';
import { CartModule } from './cart/cart.module';

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    ProductsModule,
    RecipesModule,
    CartModule,
  ],
})
export class AppModule {}
