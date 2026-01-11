import { Body, Controller, Post, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { registerSchema, emailLoginSchema, mobileLoginSchema, requestOtpSchema } from '@extinctbook/validation';
import { ZodValidationPipe } from '../common/zod.pipe';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @HttpCode(HttpStatus.OK)
    @Post('request-otp')
    requestOtp(@Body(new ZodValidationPipe(requestOtpSchema)) data: { phone: string }) {
        return this.authService.requestOtp(data.phone);
    }

    @HttpCode(HttpStatus.OK)
    @Post('resend-otp')
    resendOtp(@Body(new ZodValidationPipe(requestOtpSchema)) data: { phone: string }) {
        return this.authService.requestOtp(data.phone, true);
    }

    @HttpCode(HttpStatus.OK)
    @Post('login/email')
    signInWithEmail(@Body(new ZodValidationPipe(emailLoginSchema)) signInDto: any) {
        return this.authService.signInWithEmail(signInDto);
    }

    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard)
    @Post('login/mobile')
    signInWithMobile(@Body(new ZodValidationPipe(mobileLoginSchema)) signInDto: any) {
        return this.authService.signInWithMobile(signInDto);
    }

    @Post('register')
    signUp(@Body(new ZodValidationPipe(registerSchema)) signUpDto: any) {
        return this.authService.signUp(signUpDto);
    }
}
