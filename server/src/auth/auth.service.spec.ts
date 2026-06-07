import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;
  let jwt: JwtService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockJwt = {
    sign: jest.fn().mockReturnValue('test-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jwt = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const dto = { email: 'test@test.com', password: 'password123', name: 'Test User' };
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.register(dto);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: dto.email } });
      expect(prisma.user.create).toHaveBeenCalled();
      expect(result.access_token).toBe('test-token');
      expect(result.user.email).toBe(dto.email);
    });

    it('should throw ConflictException if email exists', async () => {
      const dto = { email: 'test@test.com', password: 'password123', name: 'Test User' };
      mockPrisma.user.findUnique.mockResolvedValue({ id: '1', ...dto });

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should successfully login user', async () => {
      const dto = { email: 'test@test.com', password: 'password123' };
      const hashedPassword = await bcrypt.hash(dto.password, 1);
      
      mockPrisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: dto.email,
        passwordHash: hashedPassword,
      });

      const result = await service.login(dto);

      expect(result.access_token).toBe('test-token');
      expect(result.user.email).toBe(dto.email);
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const dto = { email: 'test@test.com', password: 'wrongpassword' };
      const hashedPassword = await bcrypt.hash('password123', 1);
      
      mockPrisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: dto.email,
        passwordHash: hashedPassword,
      });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
