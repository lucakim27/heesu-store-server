import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import type { PublicUser, User } from './entities/user.entity.js';

const PUBLIC_COLUMNS = '"id", "email", "name", "createdAt", "updatedAt"';

export class DuplicateEmailError extends Error {}

export type NewUser = Pick<User, 'email' | 'name' | 'passwordHash'>;

@Injectable()
export class UsersRepository {
  constructor(private readonly db: DatabaseService) {}

  findAll(): Promise<PublicUser[]> {
    return this.db.query<PublicUser>(`
      SELECT ${PUBLIC_COLUMNS}
      FROM "users"
      ORDER BY "createdAt" DESC
    `);
  }

  async findById(id: string): Promise<PublicUser | null> {
    const [user] = await this.db.query<PublicUser>(
      `
      SELECT ${PUBLIC_COLUMNS}
      FROM "users"
      WHERE "id" = $1
      `,
      [id],
    );
    return user ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [user] = await this.db.query<User>(
      `
      SELECT *
      FROM "users"
      WHERE "email" = $1
      `,
      [email],
    );
    return user ?? null;
  }

  async create(data: NewUser): Promise<PublicUser> {
    try {
      const [user] = await this.db.query<PublicUser>(
        `
        INSERT INTO "users" (
          "id",
          "email",
          "name",
          "passwordHash",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        RETURNING ${PUBLIC_COLUMNS}
        `,
        [randomUUID(), data.email, data.name, data.passwordHash],
      );
      return user;
    } catch (error) {
      throw this.translate(error);
    }
  }

  async update(id: string, changes: Partial<NewUser>): Promise<PublicUser | null> {
    const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
    const params: unknown[] = [id];

    for (const column of ['email', 'name', 'passwordHash'] as const) {
      if (changes[column] !== undefined) {
        params.push(changes[column]);
        sets.push(`"${column}" = $${params.length}`);
      }
    }

    try {
      const [user] = await this.db.query<PublicUser>(
        `
        UPDATE "users"
        SET ${sets.join(', ')}
        WHERE "id" = $1
        RETURNING ${PUBLIC_COLUMNS}
        `,
        params,
      );
      return user ?? null;
    } catch (error) {
      throw this.translate(error);
    }
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.query(
      `
      DELETE FROM "users"
      WHERE "id" = $1
      RETURNING "id"
      `,
      [id],
    );
    return deleted.length > 0;
  }

  private translate(error: unknown): unknown {
    const { code, constraint } = error as { code?: string; constraint?: string };
    if (code === '23505' && constraint === 'users_email_key') {
      return new DuplicateEmailError();
    }
    return error;
  }
}
