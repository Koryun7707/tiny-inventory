import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return access token and user on valid credentials', async () => {
      const mockToken = 'mock-jwt-token';
      mockJwtService.sign.mockReturnValue(mockToken);

      const result = await service.login({
        email: 'admin@demo.com',
        password: 'demo123',
      });

      expect(result).toEqual({
        accessToken: mockToken,
        user: {
          id: '1',
          email: 'admin@demo.com',
          name: 'Demo Admin',
        },
      });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: '1',
        email: 'admin@demo.com',
      });
    });

    it('should throw UnauthorizedException on invalid email', async () => {
      await expect(
        service.login({
          email: 'wrong@email.com',
          password: 'demo123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      await expect(
        service.login({
          email: 'admin@demo.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should be case-insensitive for email', async () => {
      const mockToken = 'mock-jwt-token';
      mockJwtService.sign.mockReturnValue(mockToken);

      const result = await service.login({
        email: 'ADMIN@DEMO.COM',
        password: 'demo123',
      });

      expect(result.user.email).toBe('admin@demo.com');
    });
  });

  describe('validateUser', () => {
    it('should return user if payload is valid', async () => {
      const result = await service.validateUser({
        sub: '1',
        email: 'admin@demo.com',
      });

      expect(result).toEqual({
        id: '1',
        email: 'admin@demo.com',
        name: 'Demo Admin',
      });
    });

    it('should return null if user not found', async () => {
      const result = await service.validateUser({
        sub: '999',
        email: 'nonexistent@demo.com',
      });

      expect(result).toBeNull();
    });
  });

  describe('getMe', () => {
    it('should return user data', async () => {
      const result = await service.getMe('1');

      expect(result).toEqual({
        id: '1',
        email: 'admin@demo.com',
        name: 'Demo Admin',
      });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      await expect(service.getMe('999')).rejects.toThrow(UnauthorizedException);
    });
  });
});
