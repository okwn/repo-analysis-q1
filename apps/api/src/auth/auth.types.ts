/**
 * Auth types - production-ready for future OAuth/JWT integration.
 * Swap AuthStrategy implementation to plug in real provider.
 */

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface RequestWithUser {
  user?: AuthUser;
}
