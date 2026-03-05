import { PrismaClient, User, UserRole } from '@prisma/client';


const prisma = new PrismaClient();

const mapKeycloakRolesToPrisma = (kcRoles: string[]): UserRole[] => {
  const availableRoles = Object.values(UserRole) as string[];

  const validRoles = kcRoles
    .map((r) => r.toUpperCase())
    .filter((r) => availableRoles.includes(r)) as UserRole[];

  return validRoles.length > 0 ? validRoles : [UserRole.VIEWER];
};

export const syncUserWithDatabase = async (payload: any): Promise<User> => {
  const { sub, email, preferred_username, realm_access } = payload;

  const kcRoles = realm_access?.roles || [];
  const finalRoles = mapKeycloakRolesToPrisma(kcRoles);

  return await prisma.user.upsert({
    where: { id: sub },
    update: {
      email: email,
      username: preferred_username,
      role: finalRoles,
    },
    create: {
      id: sub,
      email: email || `unknown-${sub}@chaos.local`,
      username: preferred_username || 'Anonymous',
      role: finalRoles,
    },
  });
};