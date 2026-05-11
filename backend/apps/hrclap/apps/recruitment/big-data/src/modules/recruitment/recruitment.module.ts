// import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
// import { RouterModule, Route } from 'nest-router';
// import { LoggerMiddleware } from 'apps/hrclap/common/services';
// import { BulkUploadModule } from './candidate/bulk-upload/bulk-upload.module';
// @Module({
//   imports: [
//     RouterModule.forRoutes([
//       {
//         path: '/recruitment',
//         children: [
//           {
//             path: '/candidate',
//             children: [{ path: '/', module: BulkUploadModule }],
//           },
//         ],
//       },
//     ]),
//     BulkUploadModule,
//   ],
// })
// export class RecruitmentModule implements NestModule {
//   configure(consumer: MiddlewareConsumer) {
//     consumer.apply(LoggerMiddleware).forRoutes('/');
//   }
// }
