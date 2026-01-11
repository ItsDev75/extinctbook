import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { registerSchema, emailLoginSchema, mobileLoginSchema } from '@extinctbook/validation';
import { z } from 'zod';

type RegisterDto = z.infer<typeof registerSchema>;
type EmailLoginDto = z.infer<typeof emailLoginSchema>;
type MobileLoginDto = z.infer<typeof mobileLoginSchema>;

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) { }

    async signUp(registerDto: RegisterDto) {
        const existing = registerDto.email
            ? await this.usersService.findOne(registerDto.email)
            : await this.usersService.findByPhone(registerDto.phone!);

        if (existing) {
            throw new ConflictException('User already exists');
        }
        const newUser = await this.usersService.create(registerDto);
        return this.generateTokens(newUser.id, (newUser.email || newUser.phone)!);
    }

    async requestOtp(phone: string, isResend: boolean = false) {
        const user = await this.usersService.findByPhone(phone);
        if (!user) {
            throw new UnauthorizedException('Phone number not registered');
        }

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Hash the OTP
        const otpHash = await bcrypt.hash(otp, 10);

        // Set expiry (5 minutes)
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 5);

        if (!expiresAt) {
            throw new UnauthorizedException('OTP expired');
        }


        // Clear old OTPs
        await this.usersService.prisma.otp.deleteMany({ where: { phone } });

        // Store new OTP
        await this.usersService.prisma.otp.create({
            data: {
                phone,
                otp_hash: otpHash,
                expires_at: expiresAt,
            }
        });

        // Generate a temporary JWT for this OTP session
        const preAuthToken = await this.jwtService.signAsync(
            { phone, type: 'pre_auth' },
            { expiresIn: '5m' }
        );

        this.logger.log(`[AUTH] Generated OTP for ${phone}: ${otp}`);

        return {
            status: 'success',
            message: isResend ? 'OTP resent successfully' : 'OTP sent successfully',
            data: {
                phone,
                otp, // Returned as requested for development/testing
                pre_auth_token: preAuthToken,
                expires_at: expiresAt.toISOString(),
                expires_in: 300 // 5 minutes in seconds
            }
        };
    }

    async signInWithEmail(loginDto: EmailLoginDto) {
        const user = await this.usersService.findOne(loginDto.email);
        if (!user || !user.password_hash) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const isMatch = await bcrypt.compare(loginDto.password, user.password_hash);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.generateTokens(user.id, user.email!);
    }

    async signInWithMobile(loginDto: MobileLoginDto) {
        const user = await this.usersService.findByPhone(loginDto.phone);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        // Verify OTP from Database
        const otpRecord = await this.usersService.prisma.otp.findFirst({
            where: {
                phone: loginDto.phone,
            },
            orderBy: { created_at: 'desc' }
        });

        if (!otpRecord) {
            this.logger.warn(`OTP login failed for ${loginDto.phone}: OTP not found or expired`);
            throw new UnauthorizedException('OTP has expired. Please request a new OTP');
        }

        this.logger.log(`[AUTH] Verifying OTP for ${loginDto.phone}. Input OTP: ${loginDto.otp}`);
        const isOtpMatch = await bcrypt.compare(loginDto.otp, otpRecord.otp_hash);

        if (!isOtpMatch) {
            const attempts = otpRecord.attempts + 1;

            if (attempts >= 3) {
                this.logger.warn(`OTP login failed for ${loginDto.phone}: Max attempts exceeded`);
                await this.usersService.prisma.otp.delete({ where: { id: otpRecord.id } });
                throw new UnauthorizedException('Max OTP attempts exceeded. Please request a new OTP.');
            }

            await this.usersService.prisma.otp.update({
                where: { id: otpRecord.id },
                data: { attempts }
            });

            this.logger.error(`[AUTH] OTP mismatch for ${loginDto.phone}. Attempt ${attempts}/3`);
            throw new UnauthorizedException(`Invalid OTP. ${3 - attempts} attempts remaining.`);
        }

        // Cleanup
        await this.usersService.prisma.otp.delete({ where: { id: otpRecord.id } });

        return this.generateTokens(user.id, user.phone!);
    }

    private async generateTokens(userId: string, emailOrPhone: string) {
        const payload = { sub: userId, emailOrPhone: emailOrPhone };
        const accessToken = await this.jwtService.signAsync(payload);
        const refreshToken = await this.jwtService.signAsync(payload, { expiresIn: '7d' });

        return {
            status: 'success',
            data: {
                access_token: accessToken,
                refresh_token: refreshToken,
                expires_in: 900,
                token_type: 'Bearer'
            }
        };
    }
}
