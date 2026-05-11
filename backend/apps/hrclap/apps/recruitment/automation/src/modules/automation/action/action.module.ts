import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { ActionController } from './action.controller';
import { ActionService } from './action.service';
import { TypegooseModule } from 'nestjs-typegoose';
import { RecruitmentCandidateBulkUpload } from 'apps/hrclap/common/databases';
import { AgendaModule } from 'agenda-nest';
import { ModuleRef } from '@nestjs/core';
import Agenda from 'agenda';
import { ActionQueue } from './action.queue';

@Module({
  imports: [
    TypegooseModule.forFeature([]),
    // AgendaModule.registerQueue('agenda-notifications', {
    //   autoStart: true, // default: true
    //   collection: 'agenda-notifications', // default: notifications-queue (`${queueName}-queue`)
    // }),
    // AgendaModule.registerQueue('agenda-notifications', {
    //   autoStart: false, // default: true
    //   // collection: 'agenda-notifications', // default: notifications-queue (`${queueName}-queue`)
    // }),
    AgendaModule.registerQueue('agenda-notifications', {
      autoStart: true,
      collection: 'agenda-notifications',
    }),
    // AgendaModule.registerQueueAsync('agenda-notifications', {
    //   useFactory: (config: ConfigService) => {
    //     return {
    //       autoStart: true,
    //     };
    //   },
    //   inject: [ConfigService],
    // }),
  ],
  controllers: [ActionController],
  providers: [ActionService, ActionQueue],
})
export class ActionModule implements OnApplicationBootstrap {
  constructor(private readonly moduleRef: ModuleRef) {}

  async onApplicationBootstrap() {
    // const queue = this.moduleRef.get<Agenda>('notifications-queue', { strict: false });
    // await queue.start();
  }
}
