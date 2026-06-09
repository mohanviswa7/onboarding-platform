import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));

  try {
    const config = new DocumentBuilder()
      .setTitle('Onboarding Platform API')
      .setDescription('APIs for job governance, student matching, and analytics')
      .setVersion('1.0')
      .addApiKey({ type: 'apiKey', name: 'x-user-role', in: 'header' }, 'x-user-role')
      .addApiKey({ type: 'apiKey', name: 'x-user-id', in: 'header' }, 'x-user-id')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  } catch (error: any) {
    console.warn('Swagger setup failed, continuing without docs:', error?.message || 'Unknown error');
  }

  await app.listen(3000);
  console.log('Backend listening on http://localhost:3000/api');
  console.log('Swagger docs available at http://localhost:3000/api/docs');
}

bootstrap();
