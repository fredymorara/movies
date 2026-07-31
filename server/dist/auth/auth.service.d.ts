import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(data: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    login(data: LoginDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            avatarUrl: any;
        };
    }>;
    updateProfile(userId: string, data: UpdateProfileDto): Promise<{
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
