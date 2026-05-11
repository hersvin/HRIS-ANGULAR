import { CustomNodeJsGlobal } from 'custom';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cluster from 'cluster';
import * as compression from 'compression';
import * as useragent from 'express-useragent';
import * as helmet from 'helmet';
import { RedisIoAdapter } from './adapter/redis.io.adapter';
import { ConferenceModule } from './conference.module';
import * as trimRequest from 'trim-request';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { createMediasoupWorker } from './mediasoup';

declare const global: CustomNodeJsGlobal;

async function bootstrap() {
  // Mediasoup Setup
  global.mediasoupRouter = await createMediasoupWorker();

  const app = await NestFactory.create<NestExpressApplication>(ConferenceModule, {
    bodyParser: true,
    cors: true,
  });

  app.useWebSocketAdapter(new RedisIoAdapter(app));

  const PORT = process.env.PORT || 3000;
  const apiVersionOne = 'api/v1';
  const appTitle = 'Conference Clap Core';

  app.use(compression());
  app.disable('x-powered-by');

  app.enableCors();
  app.use(useragent.express());

  // Enable the class validator globally
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  // Trim request
  app.use(trimRequest.all);

  // Swagger configuration
  app.setGlobalPrefix(apiVersionOne);
  const options = new DocumentBuilder()
    .setTitle(`${appTitle} - API Documentation`)
    .setDescription(`${appTitle} documentation of the application`)
    .setVersion('1.0')
    .setExternalDoc('For more information', 'http://hrclap.com/contact')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' }, process.env.AUTHORIZATION_KEY)
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: `${appTitle} - API Documentation`,
    customfavIcon: '/favicon.ico',
  });

  /* refuse iframe injection */
  app.use(
    helmet({
      frameguard: {
        action: 'deny',
      },
    }),
  );

  // Cluster configuration
  if (process.env.NODE_ENV === 'production') {
    if (cluster.isMaster) {
      const numWorkers = require('os').cpus().length;

      Logger.log('Master cluster setting up ' + numWorkers + ' workers');

      for (let i = 0; i < numWorkers; i++) {
        cluster.fork();
      }

      cluster.on('online', (worker) => {
        Logger.log('Worker ' + worker.process.pid + ' is online');
      });

      cluster.on('exit', (worker, code, signal) => {
        Logger.log('Worker ' + worker.process.pid + ' died with code: ' + code + ', and signal: ' + signal);
        Logger.log('Starting a new worker');
        cluster.fork();
      });
    } else {
      /* start running a server in a multiple worker */
      await app.listen(PORT, () => {
        Logger.log(`[CONFERENCE] Server is now running in production at port ${PORT}`); // unless $PORT is undefined, in which case you're listening to 8081.
      });

      /* Catch when server is error then restart the server */
      process.on('uncaughtException', (err) => {
        Logger.log(err);
        process.exit(1);
      });
    }
  } else {
    /* start running a server in a single worker */
    await app.listen(PORT, () => {
      Logger.log(`[CONFERENCE] Server is now running in development at port ${PORT}`); // unless $PORT is undefined, in which case you're listening to 8081.
    });
  }
}
bootstrap();
