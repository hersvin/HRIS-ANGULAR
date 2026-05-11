import { HttpStatus, Injectable } from '@nestjs/common';
import { ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { ActionDTO } from './dto';
import { InjectQueue } from 'agenda-nest';
import { Every, OnQueueReady, Queue } from 'agenda-nest';
import Agenda, { Job, JobPriority } from 'agenda';
import { DateTime } from 'luxon';

@Queue('agenda-notifications')
export class ActionQueue {
  constructor(@InjectQueue('agenda-notifications') private readonly agendaNotification: Agenda) {
    this.agendaNotification.define('automation-action', this.definedAgenda);
    agendaNotification.on('start', this.startAgenda);
    agendaNotification.on('start:automation-action', this.startAgenda);
    agendaNotification.on('success:automation-action', this.successAgenda);
    agendaNotification.on('complete:automation-action', this.completedAgenda);
    agendaNotification.on('fail:automation-action', this.failAgenda);
  }

  public async start(): Promise<void> {
    // await this.agendaNotification.schedule(
    //   // DateTime.now()
    //   //   .plus({
    //   //     second: 10,
    //   //   })
    //   //   .toJSDate(),
    //   'in 5 seconds',
    //   'sendNotification',
    //   {
    //     to: 'user@example.com',
    //   },
    // );
    // this.agendaNotification.define(
    //   'sendNotification-info',
    //   {
    //     priority: JobPriority.highest,
    //     concurrency: 20,
    //   },
    //   { to: 'example@example.com' },
    // );
    // const workflowAction = this.agendaNotification.create('automation-action', { assignedWorkflowInCandidateId: 99122, workflowNodeActionId: 1234 });
    const d = await this.agendaNotification.schedule(
      DateTime.now()
        .plus({
          seconds: 10,
        })
        .toJSDate(),
      // ['automation-action'],
      'automation-action',
      { assignedWorkflowInCandidateId: 99122, workflowNodeActionId: 1234 },
    );

    // Cancel the running job
    // await this.agendaNotification.cancel({ 'data.assignedWorkflowInCandidateId': 99122 });

    // Pause the running job
    await this.agendaNotification.disable({ 'data.assignedWorkflowInCandidateId': 99122 });

    // // Resume the running job
    // await this.agendaNotification.enable({ 'data.assignedWorkflowInCandidateId': 99122 });

    // .save();
    // .schedule('in 5 seconds').save();
  }

  public async resume(): Promise<void> {
    // Resume the running job
    await this.agendaNotification.enable({ 'data.assignedWorkflowInCandidateId': 99122 });
  }

  public startAgenda(job: Job): void {
    console.log('startAgenda ');
  }

  public successAgenda(job: Job): void {
    console.log('successAgenda ');
  }

  public async completedAgenda(job: Job): Promise<void> {
    job.remove();
    // console.log('completedAgenda');
    // await this.agendaNotification.schedule(
    //   DateTime.now()
    //     .plus({
    //       seconds: 3,
    //     })
    //     .toJSDate(),
    //   ['automation-action'],
    //   job.attrs.data,
    // );
  }

  public failAgenda(err, job: Job): void {
    console.log('completedAgenda');
  }

  public definedAgenda(job: Job): void {
    console.log('definedAgenda', job.attrs._id);
  }

  // @Every('1 second')
  // public async run(): Promise<IResponseHandlerParams> {
  //   try {
  //     // await this.agendaNotification.schedule('******', 'sendNotification', {
  //     //   to: 'user@example.com',
  //     // });
  //     console.log(1);
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.BAD_REQUEST,
  //       statusCode: ActionStatus.REQUEST_DENIED,
  //       message: 'Request cannot process',
  //     });
  //   } catch (error) {
  //     console.log(error);
  //     return ResponseHandlerService({
  //       success: false,
  //       httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
  //       statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
  //       message: 'Unable to process your data',
  //       errorDetails: error,
  //     });
  //   }
  // }
}
