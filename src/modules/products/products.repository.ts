import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import type { Product } from './entities/product.entity.js';

const UPDATABLE = [
  'categoryId',
  'name',
  'price',
  'description',
  'brand',
  'images',
  'stock',
] as const;

@Injectable()
export class ProductsRepository {
  constructor(private readonly db: DatabaseService) {}

  findAll(): Promise<Product[]> {
    return this.db.query<Product>(
      `SELECT * FROM "products" ORDER BY "createdAt" DESC`,
    );
  }

  async findById(id: string): Promise<Product | null> {
    const [product] = await this.db.query<Product>(
      `SELECT * FROM "products" WHERE "id" = $1`,
      [id],
    );
    return product ?? null;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const [product] = await this.db.query<Product>(
      `
      INSERT INTO "products" (
        "id", "sellerId", "categoryId", "name", "price",
        "description", "brand", "images", "stock", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
      RETURNING *
      `,
      [
        randomUUID(),
        dto.sellerId ?? null,
        dto.categoryId ?? null,
        dto.name,
        dto.price,
        dto.description ?? null,
        dto.brand ?? null,
        dto.images ?? [],
        dto.stock ?? 0,
      ],
    );
    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product | null> {
    const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
    const params: unknown[] = [id];

    for (const column of UPDATABLE) {
      if (dto[column] !== undefined) {
        params.push(dto[column]);
        sets.push(`"${column}" = $${params.length}`);
      }
    }

    const [product] = await this.db.query<Product>(
      `
      UPDATE "products"
      SET ${sets.join(', ')}
      WHERE "id" = $1
      RETURNING *
      `,
      params,
    );
    return product ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.query(
      `DELETE FROM "products" WHERE "id" = $1 RETURNING "id"`,
      [id],
    );
    return deleted.length > 0;
  }
}
