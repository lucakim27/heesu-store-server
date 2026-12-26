import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import type { Account, PublicUser, User } from './entities/user.entity.js';

const PUBLIC_COLUMNS = '"id", "username", "name", "photo", "bio", "createdAt"';

// to_char keeps the date as text, so time zones can't shift it.
const DOB_COLUMN = `to_char("dob", 'YYYY-MM-DD') AS "dob"`;
const ACCOUNT_COLUMNS = `${PUBLIC_COLUMNS}, "email", "phone", "updatedAt", ${DOB_COLUMN}`;

const WRITABLE = [
  'email',
  'username',
  'name',
  'passwordHash',
  'phone',
  'photo',
  'bio',
  'dob',
] as const;

export type UserData = Partial<Pick<User, (typeof WRITABLE)[number]>>;
export type NewUser = UserData & Pick<User, 'email' | 'name' | 'passwordHash'>;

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
      `SELECT ${PUBLIC_COLUMNS} FROM "users" WHERE "id" = $1`,
      [id],
    );
    return user ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [user] = await this.db.query<User>(
      `SELECT ${ACCOUNT_COLUMNS}, "passwordHash" FROM "users" WHERE "email" = $1`,
      [email],
    );
    return user ?? null;
  }

  async create(data: NewUser): Promise<Account> {
    const columns = WRITABLE.filter((column) => data[column] !== undefined);
    const names = columns.map((column) => `"${column}"`).join(', ');
    const placeholders = columns.map((_, i) => `$${i + 2}`).join(', ');

    const [user] = await this.db.query<Account>(
      `
      INSERT INTO "users" ("id", ${names}, "updatedAt")
      VALUES ($1, ${placeholders}, CURRENT_TIMESTAMP)
      RETURNING ${ACCOUNT_COLUMNS}
      `,
      [randomUUID(), ...columns.map((column) => data[column])],
    );
    return user;
  }

  async update(id: string, changes: UserData): Promise<Account | null> {
    const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
    const params: unknown[] = [id];

    for (const column of WRITABLE) {
      if (changes[column] !== undefined) {
        params.push(changes[column]);
        sets.push(`"${column}" = $${params.length}`);
      }
    }

    const [user] = await this.db.query<Account>(
      `
      UPDATE "users"
      SET ${sets.join(', ')}
      WHERE "id" = $1
      RETURNING ${ACCOUNT_COLUMNS}
      `,
      params,
    );
    return user ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.query(
      `DELETE FROM "users" WHERE "id" = $1 RETURNING "id"`,
      [id],
    );
    return deleted.length > 0;
  }
}
