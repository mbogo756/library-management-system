import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';

export interface FindBooksQuery {
  genreId?: string | number;
  search?: string;
  page?: string | number;
  limit?: string | number;
}

export interface UpdateBookDto {
  title?: string;
  author?: string;
  isbn?: string;
  totalCopies?: number;
  genreId?: number;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: data.genreId },
    });
    if (!genre) {
      throw new NotFoundException(`Genre #${data.genreId} not found`);
    }

    const existingIsbn = await this.prisma.book.findUnique({
      where: { isbn: data.isbn.trim() },
    });
    if (existingIsbn) {
      throw new ConflictException('A book with this ISBN already exists');
    }

    return this.prisma.book.create({
      data: {
        title: data.title.trim(),
        author: data.author.trim(),
        isbn: data.isbn.trim(),
        totalCopies: data.totalCopies,
        genreId: data.genreId,
      },
      include: { genre: true },
    });
  }

  async findAll(query: FindBooksQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.genreId !== undefined && query.genreId !== '') {
      const parsedGenreId = Number(query.genreId);
      if (!Number.isNaN(parsedGenreId)) {
        where.genreId = parsedGenreId;
      }
    }

    if (query.search && query.search.trim().length > 0) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { genre: true },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }
    return book;
  }

  async update(id: number, data: UpdateBookDto) {
    await this.findOne(id);

    if (data.genreId !== undefined) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: data.genreId },
      });
      if (!genre) {
        throw new NotFoundException(`Genre #${data.genreId} not found`);
      }
    }

    return this.prisma.book.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.author !== undefined ? { author: data.author.trim() } : {}),
        ...(data.isbn !== undefined ? { isbn: data.isbn.trim() } : {}),
        ...(data.totalCopies !== undefined
          ? { totalCopies: data.totalCopies }
          : {}),
        ...(data.genreId !== undefined ? { genreId: data.genreId } : {}),
      },
      include: { genre: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}