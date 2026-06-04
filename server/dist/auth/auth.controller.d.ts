import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(body: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    login(body: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    getProfile(req: any): any;
    updateProfile(req: any, body: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
}
