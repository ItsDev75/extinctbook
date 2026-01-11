import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BusinessUserRole } from '@extinctbook/shared-types';
import { PrismaService } from './prisma.service';
import { ROLES_KEY } from './decorators';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector, private prisma: PrismaService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<BusinessUserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const businessId = request.headers['x-business-id'];

        if (!user || !user.sub) {
            return false;
        }

        if (!businessId) {
            throw new BadRequestException('x-business-id header is required for this action');
        }

        const businessUser = await this.prisma.businessUser.findUnique({
            where: {
                business_id_user_id: {
                    business_id: businessId,
                    user_id: user.sub,
                },
            },
        });

        if (!businessUser) {
            throw new ForbiddenException('User does not belong to this business');
        }

        if (businessUser.deleted_at) {
            throw new ForbiddenException('User access to this business has been revoked');
        }

        // Cast database role to shared-type role enum for comparison
        if (!requiredRoles.includes(businessUser.role as unknown as BusinessUserRole)) {
            throw new ForbiddenException('User does not have required role');
        }

        return true;
    }
}
