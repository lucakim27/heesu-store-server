import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import type { Category } from './entities/category.entity.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly categories: CategoriesRepository) {}

  findAll(): Promise<Category[]> {
    return this.categories.findAll();
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categories.findById(id);
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }
    return category;
  }

  create(dto: CreateCategoryDto): Promise<Category> {
    return this.categories.create(dto);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.categories.update(id, dto);
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }
    return category;
  }

  async remove(id: string): Promise<void> {
    if (!(await this.categories.delete(id))) {
      throw new NotFoundException(`Category ${id} not found`);
    }
  }
}
