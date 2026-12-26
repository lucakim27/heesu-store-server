import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import type { Category } from './entities/category.entity.js';

@Injectable()
export class CategoriesRepository {
  constructor(private readonly db: DatabaseService) {}

  findAll(): Promise<Category[]> {
    return this.db.query<Category>(
      `SELECT * FROM "categories" ORDER BY "name"`,
    );
  }

  async findById(id: string): Promise<Category | null> {
    const [category] = await this.db.query<Category>(
      `SELECT * FROM "categories" WHERE "id" = $1`,
      [id],
    );
    return category ?? null;
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const [category] = await this.db.query<Category>(
      `
      INSERT INTO "categories" ("id", "slug", "name", "updatedAt")
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [randomUUID(), dto.slug, dto.name],
    );
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category | null> {
    const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
    const params: unknown[] = [id];

    for (const column of ['slug', 'name'] as const) {
      if (dto[column] !== undefined) {
        params.push(dto[column]);
        sets.push(`"${column}" = $${params.length}`);
      }
    }

    const [category] = await this.db.query<Category>(
      `
      UPDATE "categories"
      SET ${sets.join(', ')}
      WHERE "id" = $1
      RETURNING *
      `,
      params,
    );
    return category ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.query(
      `DELETE FROM "categories" WHERE "id" = $1 RETURNING "id"`,
      [id],
    );
    return deleted.length > 0;
  }
}
