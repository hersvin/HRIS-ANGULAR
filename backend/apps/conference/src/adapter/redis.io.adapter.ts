import { IoAdapter } from '@nestjs/platform-socket.io';
import { RedisClient } from 'redis';
import { ServerOptions } from 'socket.io';
import { createAdapter } from 'socket.io-redis';

const pubClient = new RedisClient({
  // host: 'redis-10322.c252.ap-southeast-1-1.ec2.cloud.redislabs.com',
  // port: '10322',
  // auth_pass: 'KH0vsVaE8ma6JDao9rT66poaAqmbfOaI',
  host: 'redis-16924.c1.ap-southeast-1-1.ec2.cloud.redislabs.com',
  port: '16924',
  auth_pass: 'ODKuiW43n3FpWTIb11zA4m0OIg0ofGkE',
});
const subClient = pubClient.duplicate();
const redisAdapter = createAdapter({ pubClient, subClient });

export class RedisIoAdapter extends IoAdapter {
  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, options);
    server.adapter(redisAdapter);
    return server;
  }
}
