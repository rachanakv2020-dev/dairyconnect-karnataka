export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  CONTENT_MANAGER: 'Content Manager',
  MODERATOR: 'Moderator',
};

/**
 * UI-level permission helper.
 * IMPORTANT: Always enforce real authorization on the Express/PostgreSQL backend!
 */
export function hasPermission(role, permission) {
  if (!role) return false;
  if (role === ROLES.SUPER_ADMIN) return true;

  const map = {
    [ROLES.CONTENT_MANAGER]: [
      'dashboard:view',
      'guides:manage',
      'breeds:manage',
      'feeding:manage',
      'healthcare:manage',
      'sheds:manage',
      'calculator:manage',
      'schemes:manage',
      'reports:view',
    ],
    [ROLES.MODERATOR]: [
      'dashboard:view',
      'stories:manage',
      'surveys:manage',
      'community:manage',
      'reports:view',
    ],
  };

  return (map[role] || []).includes(permission);
}

export const ROLE_BADGE_MAP = {
  'Super Admin': 'forest',
  'Content Manager': 'fresh',
  Moderator: 'gold',
};
