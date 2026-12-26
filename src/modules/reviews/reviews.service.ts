import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductsService } from '../products/products.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import type { Review } from './entities/review.entity.js';
import { ReviewsRepository } from './reviews.repository.js';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly reviews: ReviewsRepository,
    private readonly products: ProductsService,
  ) {}

  async findByProduct(productId: string): Promise<Review[]> {
    await this.products.findOne(productId); // 404 if there's no such product
    return this.reviews.findByProduct(productId);
  }

  async create(productId: string, dto: CreateReviewDto): Promise<Review> {
    await this.products.findOne(productId);
    return this.reviews.create(productId, dto);
  }

  async update(id: string, dto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviews.update(id, dto);
    if (!review) {
      throw new NotFoundException(`Review ${id} not found`);
    }
    return review;
  }

  async remove(id: string): Promise<void> {
    if (!(await this.reviews.delete(id))) {
      throw new NotFoundException(`Review ${id} not found`);
    }
  }
}
