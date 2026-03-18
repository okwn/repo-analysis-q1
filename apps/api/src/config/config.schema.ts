import { plainToInstance } from "class-transformer";
import {
  IsNumber,
  IsOptional,
  IsString,
  IsIn,
  validateSync,
} from "class-validator";

const isProduction = () => process.env.NODE_ENV === "production";

export class EnvironmentVariables {
  @IsNumber()
  @IsOptional()
  PORT = 3001;

  @IsString()
  @IsIn(["development", "production", "test"])
  @IsOptional()
  NODE_ENV = "development";

  @IsString()
  @IsOptional()
  DATABASE_URL = "postgresql://repq1:repq1_dev@localhost:5432/repq1";

  @IsString()
  @IsOptional()
  REDIS_HOST = "localhost";

  @IsNumber()
  @IsOptional()
  REDIS_PORT = 6379;

  @IsString()
  @IsOptional()
  REDIS_URL = "redis://localhost:6379";

  @IsString()
  @IsOptional()
  ANALYZER_URL = "http://localhost:8000";

  @IsString()
  @IsOptional()
  ANALYZER_API_KEY?: string;

  // GitHub App
  @IsNumber()
  @IsOptional()
  GITHUB_APP_ID?: number;

  @IsString()
  @IsOptional()
  GITHUB_APP_PRIVATE_KEY?: string;

  @IsString()
  @IsOptional()
  GITHUB_WEBHOOK_SECRET?: string;

  @IsString()
  @IsOptional()
  GITHUB_APP_CLIENT_ID?: string;

  @IsString()
  @IsOptional()
  GITHUB_APP_CLIENT_SECRET?: string;

  @IsString()
  @IsOptional()
  DEV_ALLOW_DEV_USER?: string;

  @IsString()
  @IsOptional()
  DEV_USER_ID?: string;

  @IsString()
  @IsOptional()
  CORS_ORIGIN?: string;

  // JWT (production auth)
  @IsString()
  @IsOptional()
  JWT_SECRET?: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN?: string;

  // Internal API key (worker, exports/process)
  @IsString()
  @IsOptional()
  INTERNAL_API_KEY?: string;
}

export function validate(config: Record<string, unknown>): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const msg = errors.map((e) => Object.values(e.constraints ?? {}).join(", ")).join("; ");
    throw new Error(`Config validation failed: ${msg}`);
  }

  if (isProduction()) {
    const required = ["DATABASE_URL"];
    const missing = required.filter((k) => !validatedConfig[k as keyof EnvironmentVariables]);
    if (missing.length > 0) {
      throw new Error(`Production requires: ${missing.join(", ")}`);
    }
    if (!validatedConfig.JWT_SECRET && !validatedConfig.DEV_ALLOW_DEV_USER) {
      throw new Error("Production requires JWT_SECRET when DEV_ALLOW_DEV_USER is not set");
    }
    if (!validatedConfig.CORS_ORIGIN || validatedConfig.CORS_ORIGIN.trim() === "") {
      throw new Error("Production requires CORS_ORIGIN (comma-separated allowed origins)");
    }
    if (!validatedConfig.INTERNAL_API_KEY || validatedConfig.INTERNAL_API_KEY.trim() === "") {
      throw new Error("Production requires INTERNAL_API_KEY for worker-to-API calls");
    }
  }

  return validatedConfig;
}
