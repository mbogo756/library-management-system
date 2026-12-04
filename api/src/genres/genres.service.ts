import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface CreateGenreInput {
  name: string;
  description?: string;
}

export interface UpdateGenreInput {
  name?: string;
  description?: string;
}

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateGenreInput) {
    const existing = await this.prisma.genre.findUnique({
      where: { name: data.name.trim() },
    });

    if (existing) {
      throw new ConflictException('Genre name already exists');
    }

    return this.prisma.genre.create({
      data: {
        name: data.name.trim(),
        description: data.description?.trim(),
      },
    });
  }

  findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre #${id} not found`);
    }

    return genre;
  }

  async update(id: number, data: UpdateGenreInput) {
    await this.findOne(id);

    if (data.name) {
      const duplicate = await this.prisma.genre.findFirst({
        where: {
          name: data.name.trim(),
          NOT: { id },
        },
      });
      if (duplicate) {
        throw new ConflictException('Genre name already exists');
      }
    }

    return this.prisma.genre.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined
          ? { description: data.description.trim() }
          : {}),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.genre.delete({
      where: { id },
    });
  }
}