import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { hashPassword } from '../../utils/password.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import type { PublicUser, User } from './entities/user.entity.js';
import { DuplicateEmailError, UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  findAll(): Promise<PublicUser[]> {
    return this.users.findAll();
  }

  async findOne(id: string): Promise<PublicUser> {
    const user = await this.users.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findByEmail(email.toLowerCase());
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const passwordHash = await hashPassword(dto.password);
    try {
      return await this.users.create({
        email: dto.email.toLowerCase(),
        name: dto.name,
        passwordHash,
      });
    } catch (error) {
      this.rethrowIfDuplicateEmail(error);
      throw error;
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<PublicUser> {
    const passwordHash =
      dto.password !== undefined ? await hashPassword(dto.password) : undefined;

    try {
      const user = await this.users.update(id, {
        email: dto.email?.toLowerCase(),
        name: dto.name,
        passwordHash,
      });
      if (!user) {
        throw new NotFoundException(`User ${id} not found`);
      }
      return user;
    } catch (error) {
      this.rethrowIfDuplicateEmail(error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.users.delete(id);
    if (!deleted) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }

  private rethrowIfDuplicateEmail(error: unknown): void {
    if (error instanceof DuplicateEmailError) {
      throw new ConflictException('Email is already registered');
    }
  }
}
