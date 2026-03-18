import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { ConfigService } from "@nestjs/config";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/http-exception.filter";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { createLogger } from "@repq1/shared";

const logger = createLogger("repq1-api");

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
  });
  const config = app.get(ConfigService);
  const port = config.get<number>("PORT", 3001);

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    })
  );

  const corsOrigin = config.get<string>("CORS_ORIGIN");
  const isProd = config.get<string>("NODE_ENV") === "production";
  app.enableCors(
    corsOrigin && corsOrigin.trim()
      ? {
          origin: corsOrigin
            .split(",")
            .map((o) => o.trim())
            .filter(Boolean),
          credentials: true,
        }
      : isProd
        ? { origin: false, credentials: false }
        : undefined
  );

  await app.listen(port);
  logger.info("API started", { port, nodeEnv: config.get("NODE_ENV") });
}

bootstrap().catch((err) => {
  logger.error("Failed to start API", undefined, { error: err.message, stack: err.stack });
  process.exit(1);
});
