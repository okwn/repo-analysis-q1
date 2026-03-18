import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Request, Response } from "express";
import { createLogger } from "@repq1/shared";

export interface ErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  error?: string;
  timestamp: string;
  path: string;
  requestId?: string;
}

const logger = createLogger("repq1-api");

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, message, error } = this.getErrorDetails(exception);
    const requestId = (request as Request & { requestId?: string }).requestId;

    logger.error(
      `${request.method} ${request.url} - ${statusCode}: ${message}`,
      { requestId, path: request.url },
      {
        statusCode,
        errorName: exception instanceof Error ? exception.name : undefined,
        stack: exception instanceof Error ? exception.stack : undefined,
      }
    );

    const body: ErrorResponse = {
      success: false,
      statusCode,
      message,
      error: error ?? undefined,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
    };

    response.status(statusCode).json(body);
  }

  private getErrorDetails(exception: unknown): {
    statusCode: number;
    message: string;
    error?: string;
  } {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const message =
        typeof exceptionResponse === "object" &&
        exceptionResponse !== null &&
        "message" in exceptionResponse
          ? (exceptionResponse as { message: string | string[] }).message
          : exception.message;
      return {
        statusCode: status,
        message: Array.isArray(message) ? message.join(", ") : message,
        error: exception.name,
      };
    }

    if (exception instanceof Error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: exception.message,
        error: "Internal Server Error",
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "An unexpected error occurred",
      error: "Internal Server Error",
    };
  }
}
