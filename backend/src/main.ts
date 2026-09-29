import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
  const port = parseInt(process.env.PORT || '5000', 10);
  const localhostOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

  app.enableCors({
    origin: process.env.NODE_ENV === 'production' ? [frontendOrigin] : [frontendOrigin, localhostOriginPattern],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true,
  });

  const attempts = new Map<string, { count: number; until: number }>();
  app.use((req, res, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin && req.headers.origin !== frontendOrigin && !(process.env.NODE_ENV !== 'production' && localhostOriginPattern.test(req.headers.origin))) return res.status(403).json({ message: 'Origin not allowed' });
    if (req.method === 'POST' && /^\/users\/(login|signup)$/.test(req.path)) {
      const now = Date.now();
      for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
      const key = req.ip || req.socket.remoteAddress;
      const item = attempts.get(key) || { count: 0, until: now + 60000 };
      attempts.set(key, item);
      if (++item.count > 15) return res.status(429).json({ message: 'Too many attempts. Try again in a minute.' });
    }
    next();
  });

  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
