import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypegooseModule } from 'nestjs-typegoose';
import { CallModule } from './modules/call/call.module';
import { ConferenceGateway } from './modules/conference.gateway';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.env.conference`,
    }),
    TypegooseModule.forRoot(process.env.MONGODB_URL),
    CallModule,
  ],
  controllers: [],
  providers: [], //ConferenceGateway
})
export class ConferenceModule {}
