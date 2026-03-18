import { Test, TestingModule } from "@nestjs/testing";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "./auth.service";
import { PrismaService } from "../prisma/prisma.service";

describe("AuthService", () => {
  let service: AuthService;
  let jwt: JwtService;
  let prisma: PrismaService;

  const mockUser = {
    id: "user-1",
    email: "test@example.com",
    name: "Test",
    avatarUrl: null,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn().mockResolvedValue(mockUser),
            },
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === "DEV_ALLOW_DEV_USER") return "true";
              if (key === "JWT_SECRET") return "test-secret";
              if (key === "JWT_EXPIRES_IN") return "7d";
              return undefined;
            }),
          },
        },
        {
          provide: JwtService,
          useValue: {
            verify: jest.fn().mockReturnValue({ sub: "user-1" }),
            sign: jest.fn().mockReturnValue("mock-jwt-token"),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwt = module.get<JwtService>(JwtService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it("resolves user from X-User-Id when DEV_ALLOW_DEV_USER", async () => {
    const user = await service.getUserFromRequest({
      headers: { "x-user-id": "user-1" },
    });
    expect(user).toEqual(mockUser);
  });

  it("resolves user from JWT when Bearer token present", async () => {
    const user = await service.getUserFromRequest({
      headers: { authorization: "Bearer valid-jwt" },
    });
    expect(user).toEqual(mockUser);
    expect(jwt.verify).toHaveBeenCalledWith("valid-jwt");
  });

  it("returns null when no auth and no dev fallback", async () => {
    const module2 = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === "DEV_ALLOW_DEV_USER") return undefined;
              if (key === "JWT_SECRET") return "test-secret";
              return undefined;
            }),
          },
        },
        {
          provide: JwtService,
          useValue: {
            verify: jest.fn().mockImplementation(() => {
              throw new Error("invalid");
            }),
          },
        },
      ],
    }).compile();
    const svc = module2.get<AuthService>(AuthService);
    const user = await svc.getUserFromRequest({ headers: {} });
    expect(user).toBeNull();
  });
});
