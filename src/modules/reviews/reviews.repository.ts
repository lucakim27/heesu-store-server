import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import type { Review } from './entities/review.entity.js';

@Injectable()
export class ReviewsRepository {
  constructor(private readonly db: DatabaseService) {}

  findByProduct(productId: string): Promise<Review[]> {
    return this.db.query<Review>(
      `SELECT * FROM "reviews" WHERE "productId" = $1 ORDER BY "createdAt" DESC`,
      [productId],
    );
  }

  async create(productId: string, dto: CreateReviewDto): Promise<Review> {
    const [review] = await this.db.query<Review>(
      `
      INSERT INTO "reviews" (
        "id", "productId", "userId", "rating", "comment", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [randomUUID(), productId, dto.userId, dto.rating, dto.comment ?? null],
    );
    return review;
  }

  async update(id: string, dto: UpdateReviewDto): Promise<Review | null> {
    const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
    const params: unknown[] = [id];

    for (const column of ['rating', 'comment'] as const) {
      if (dto[column] !== undefined) {
        params.push(dto[column]);
        sets.push(`"${column}" = $${params.length}`);
      }
    }

    const [review] = await this.db.query<Review>(
      `
      UPDATE "reviews"
      SET ${sets.join(', ')}
      WHERE "id" = $1
      RETURNING *
      `,
      params,
    );
    return review ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.query(
      `DELETE FROM "reviews" WHERE "id" = $1 RETURNING "id"`,
      [id],
    );
    return deleted.length > 0;
  }
}
