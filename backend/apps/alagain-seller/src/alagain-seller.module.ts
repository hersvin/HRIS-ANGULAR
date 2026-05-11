import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { HttpExceptionFilter } from './decorators/http-exception.filter';
import { PropertiesModule } from './modules/properties/properties.module';
import { BranchesModule } from './modules/branches/branches.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.alagain-seller`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    AuthModule,
    // AccountsModule,
    PropertiesModule,
    BranchesModule,
    ProductsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AlagainSellerModule {}
