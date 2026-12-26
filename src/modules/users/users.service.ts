import { Injectable, NotFoundException } from '@nestjs/common';
import { hashPassword } from '../../utils/password.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import type { Account, PublicUser, User } from './entities/user.entity.js';
import { UsersRepository } from './users.repository.js';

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

  async create(dto: CreateUserDto): Promise<Account> {
    const { password, email, ...profile } = dto;
    return this.users.create({
      ...profile,
      email: email.toLowerCase(),
      passwordHash: await hashPassword(password),
    });
  }

  async update(id: string, dto: UpdateUserDto): Promise<Account> {
    const { password, email, ...profile } = dto;
    const user = await this.users.update(id, {
      ...profile,
      email: email?.toLowerCase(),
      passwordHash:
        password !== undefined ? await hashPassword(password) : undefined,
    });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async remove(id: string): Promise<void> {
    if (!(await this.users.delete(id))) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
