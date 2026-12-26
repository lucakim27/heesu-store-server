import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './modules/products/products.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ProductsModule, UsersModule],
})
export class AppModule {}
