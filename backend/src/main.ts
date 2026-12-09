import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Render and other hosts sit behind a reverse proxy. Trust only that first
  // proxy so the rate limiter uses the visitor's address instead of the host.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  const frontendOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000')
    .split(',').map(origin => origin.trim()).filter(Boolean);
  const port = parseInt(process.env.PORT || '5000', 10);
  const localhostOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
  const production = process.env.NODE_ENV === 'production';

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.enableCors({
    origin: production ? frontendOrigins : [...frontendOrigins, localhostOriginPattern],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true,
  });

  const attempts = new Map<string, { count: number; until: number }>();
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigin = !!origin && (frontendOrigins.includes(origin) || (!production && localhostOriginPattern.test(origin)));
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && production && !allowedOrigin) return res.status(403).json({ message: 'Origin not allowed' });
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin && !allowedOrigin) return res.status(403).json({ message: 'Origin not allowed' });
    if (req.method === 'POST' && /^\/users\/(login|signup)$/.test(req.path)) {
      const now = Date.now();
      for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
      const key = req.ip || req.socket.remoteAddress;
      const item = attempts.get(key) || { count: 0, until: now + 15 * 60000 };
      attempts.set(key, item);
      if (++item.count > 8) return res.status(429).json({ message: 'Too many sign-in attempts. Try again in 15 minutes.' });
    }
    next();
  });

  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
