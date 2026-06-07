import type { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(body: RegisterDto, res: Response): Promise<{
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    login(body: LoginDto, res: Response): Promise<{
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    logout(res: Response): Promise<{
        success: boolean;
    }>;
    getProfile(req: any): any;
    updateProfile(req: any, body: UpdateProfileDto, res: Response): Promise<{
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
}
