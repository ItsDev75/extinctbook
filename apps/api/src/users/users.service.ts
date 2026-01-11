import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import type { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(public prisma: PrismaService) { }

    async findOne(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async findByPhone(phone: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { phone },
        });
    }

    async create(data: any): Promise<User> {
        const { password, fullName, ...userData } = data;
        let password_hash = null;
        if (password) {
            password_hash = await bcrypt.hash(password, 10);
        }

        return this.prisma.user.create({
            data: {
                ...userData,
                full_name: fullName,
                password_hash,
            },
        });
    }
}
