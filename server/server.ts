import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import app from './src/app';
import { connectDB } from './src/config/db';
import { env } from './src/config/env';

connectDB().then(() => {
  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
});