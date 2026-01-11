import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ErrorsService } from './errors.service';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger('ExceptionFilter');

    constructor(private errorsService: ErrorsService) { }

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message: any = 'Internal server error';

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            message = exception.getResponse();
        } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            // Handle Prisma Known Request Errors
            switch (exception.code) {
                case 'P2002': // Unique constraint violation
                    status = HttpStatus.CONFLICT;
                    const target = (exception.meta?.target as string[]) || [];
                    message = {
                        message: `Duplicate entry found for: ${target.join(', ')}`,
                        error: 'Conflict',
                        errorCode: 'P2002'
                    };
                    break;
                case 'P2025': // Record not found
                    status = HttpStatus.NOT_FOUND;
                    message = {
                        message: exception.message || 'Record not found',
                        error: 'Not Found',
                        errorCode: 'P2025'
                    };
                    break;
                case 'P2003': // Foreign key constraint failed
                    status = HttpStatus.BAD_REQUEST;
                    message = {
                        message: 'Related record not found (Foreign key constraint failed)',
                        error: 'Bad Request',
                        errorCode: 'P2003'
                    };
                    break;
                default:
                    message = {
                        message: `Database error: ${exception.code}`,
                        errorCode: exception.code
                    };
            }
        } else if (exception instanceof Error) {
            message = { message: exception.message, stack: process.env.NODE_ENV === 'development' ? exception.stack : undefined };
        }

        // Log the error to console with more detail
        const errorDetail = JSON.stringify(message, null, 2);
        this.logger.error(
            `🔥 [${request.method}] ${request.url} matched to ${status}\nError Details: ${errorDetail}`,
            exception instanceof Error ? exception.stack : '',
        );

        // Log to database asynchronously (don't block response)
        this.errorsService.logError({
            statusCode: status,
            path: request.url,
            method: request.method,
            message: (message as any).message || 'Unknown error',
            stack: exception instanceof Error ? exception.stack : undefined,
            requestBody: request.body,
            // We'll try to extract user ID if available (e.g. from existing auth middleware)
            userId: (request as any).user?.sub,
            // businessId might be in headers or user object, extracting if present
            businessId: (request.headers['x-business-id'] as string) || undefined,
        });


        response.status(status).json({
            status: 'fail',
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            ...(typeof message === 'object' ? message : { message }),
        });
    }
}

