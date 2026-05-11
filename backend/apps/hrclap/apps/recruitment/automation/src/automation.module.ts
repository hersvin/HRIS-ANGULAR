import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { AgendaModule } from 'agenda-nest';
import { HttpExceptionFilter } from 'apps/hrclap/common/decorators';
import { TriggerModule } from './modules/automation/trigger/trigger.module';
import { ActionModule } from './modules/automation/action/action.module';
import { ConfigService } from 'aws-sdk';
import { Db, MongoClient } from 'mongodb';

const databaseProvider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async () => {
    const client = new MongoClient(process.env.MONGODB_URL);
    await client.connect();
    return client.db();
  },
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.hrclap-automation`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    // AgendaModule.forRoot({
    //   // processEvery: '3 minutes',
    //   db: {
    //     address: process.env.MONGODB_URL,
    //   },
    // }),
    AgendaModule.forRootAsync({
      useFactory: (mongo: any) => ({
        mongo,
      }),
      inject: ['DATABASE_CONNECTION'],
      extraProviders: [databaseProvider],
    }),

    TriggerModule,
    ActionModule,
  ],
  providers: [
    databaseProvider,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AutomationModule {}
