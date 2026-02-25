import { SetMetadata } from '@nestjs/common';

export const CustomRoles = (...roles: string[]) => SetMetadata('customRoles', roles);