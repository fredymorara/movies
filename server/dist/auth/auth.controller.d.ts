import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(body: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    login(body: LoginDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    getProfile(req: any): any;
    updateProfile(req: any, body: UpdateProfileDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
}
