import { SetMetadata, createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';
import { BusinessUserRole } from '@extinctbook/shared-types';

export const ROLES_KEY = 'roles';
export const RequireRole = (...roles: BusinessUserRole[]) => SetMetadata(ROLES_KEY, roles);

export const ActiveBusinessId = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const businessId = request.headers['x-business-id'];
        if (!businessId) {
            throw new BadRequestException('x-business-id header is required');
        }
        return businessId;
    },
);

export const ActiveUserId = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.sub;
    },
);
