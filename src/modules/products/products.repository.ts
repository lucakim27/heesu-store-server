import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import type { Product } from './entities/product.entity.js';

@Injectable()
export class ProductsRepository {
	constructor(private readonly db: DatabaseService) { }

	findAll(): Promise<Product[]> {
		return this.db.query<Product>(`
			SELECT *
			FROM "products"
			ORDER BY "createdAt" DESC
		`);
	}

	async findById(id: string): Promise<Product | null> {
		const [product] = await this.db.query<Product>(
			`
			SELECT *
			FROM "products"
			WHERE "id" = $1
			`,
			[id],
		);
		return product ?? null;
	}

	async create(dto: CreateProductDto): Promise<Product> {
		const [product] = await this.db.query<Product>(
			`
			INSERT INTO "products" (
				"id",
				"name",
				"price",
				"description",
				"updatedAt"
			)
			VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
			RETURNING *
			`,
			[randomUUID(), dto.name, dto.price, dto.description ?? null],
		);
		return product;
	}

	async update(id: string, dto: UpdateProductDto): Promise<Product | null> {
		const sets = ['"updatedAt" = CURRENT_TIMESTAMP'];
		const params: unknown[] = [id];

		for (const column of ['name', 'price', 'description'] as const) {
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
			`
			DELETE FROM "products"
			WHERE "id" = $1
			RETURNING "id"
			`,
			[id],
		);
		return deleted.length > 0;
	}
}
