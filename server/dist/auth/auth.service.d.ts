import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(data: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    login(data: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    updateProfile(userId: string, data: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    private generateToken;
}
