import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InternalApiKeyGuard } from "./internal-api-key.guard";

function createMockContext(
  headers: Record<string, string | string[] | undefined>
): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as ExecutionContext;
}

describe("InternalApiKeyGuard", () => {
  let guard: InternalApiKeyGuard;

  describe("when INTERNAL_API_KEY is set", () => {
    beforeEach(() => {
      guard = new InternalApiKeyGuard({
        get: jest.fn((key: string) => {
          if (key === "INTERNAL_API_KEY") return "secret-key-123";
          if (key === "NODE_ENV") return "development";
          return undefined;
        }),
      } as unknown as ConfigService);
    });

    it("allows request with X-Internal-Api-Key header", () => {
      const ctx = createMockContext({ "x-internal-api-key": "secret-key-123" });
      expect(guard.canActivate(ctx)).toBe(true);
    });

    it("allows request with Bearer token matching key", () => {
      const ctx = createMockContext({ authorization: "Bearer secret-key-123" });
      expect(guard.canActivate(ctx)).toBe(true);
    });

    it("throws when key is wrong", () => {
      const ctx = createMockContext({ "x-internal-api-key": "wrong-key" });
      expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
    });

    it("throws when key is missing", () => {
      const ctx = createMockContext({});
      expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
    });
  });

  describe("when INTERNAL_API_KEY is not set in development", () => {
    beforeEach(() => {
      guard = new InternalApiKeyGuard({
        get: jest.fn((key: string) => {
          if (key === "INTERNAL_API_KEY") return undefined;
          if (key === "NODE_ENV") return "development";
          return undefined;
        }),
      } as unknown as ConfigService);
    });

    it("allows request with no key", () => {
      const ctx = createMockContext({});
      expect(guard.canActivate(ctx)).toBe(true);
    });
  });

  describe("when INTERNAL_API_KEY is not set in production", () => {
    beforeEach(() => {
      guard = new InternalApiKeyGuard({
        get: jest.fn((key: string) => {
          if (key === "INTERNAL_API_KEY") return undefined;
          if (key === "NODE_ENV") return "production";
          return undefined;
        }),
      } as unknown as ConfigService);
    });

    it("throws when key is required", () => {
      const ctx = createMockContext({});
      expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
    });
  });
});
