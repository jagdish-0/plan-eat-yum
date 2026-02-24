import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS - Correctly call the function
  // In production, you should configure the origin more strictly
  app.enableCors({
    origin: 'http://localhost:3000', // Allow requests from your Next.js dev server
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Allowed HTTP methods
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true, // Include if your frontend sends cookies/auth headers
  });

  // Listen on a different port to avoid conflict with Next.js (default 3000)
  await app.listen(5000); // Changed port to 5000
  console.log(`Application is running on: ${await app.getUrl()}`); // Log the URL
}
bootstrap();
