import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../common/interfaces/user-role.enum';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user || {
      role: request.headers['x-user-role'],
      userId: request.headers['x-user-id']
    };

    if (!user || !user.role) {
      throw new ForbiddenException('User role not provided');
    }

    const allowed = requiredRoles.includes(user.role as UserRole);
    if (!allowed) {
      throw new ForbiddenException('Access denied for this role');
    }

    request.user = user;
    return allowed;
  }
}
