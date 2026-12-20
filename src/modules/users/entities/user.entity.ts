import type { User } from '../../../generated/prisma/client.js';

export type { User };

export type PublicUser = Omit<User, 'passwordHash'>;
