import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const DEFAULT_RATE_PER_DAY = 5;
const DEFAULT_BORROW_DAYS = 14;

export interface UpdateBorrowRequestStatusDto {
  status: BorrowStatus;
  dueDate?: string;
  returnedAt?: string;
  ratePerDay?: number;
}

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const requestedIds = dto.bookIds?.length
      ? Array.from(new Set(dto.bookIds))
      : dto.bookId
        ? [dto.bookId]
        : [];

    if (requestedIds.length === 0) {
      throw new BadRequestException('Provide bookId or bookIds from your reading list');
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: requestedIds } },
    });

    if (books.length !== requestedIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missingIds = requestedIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(`Book(s) not found: ${missingIds.join(', ')}`);
    }

    const defaultDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + DEFAULT_BORROW_DAYS * 24 * 60 * 60 * 1000);

    const created = await this.prisma.$transaction(
      requestedIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: BorrowStatus.PENDING,
            dueDate: defaultDueDate,
          },
          include: {
            book: { select: { id: true, title: true, author: true, isbn: true } },
            user: { select: { id: true, name: true, email: true, role: true } },
          },
        }),
      ),
    );

    return created.length === 1 ? created[0] : created;
  }

  async findAll(user: { id: number; role: string }) {
    const isLibrarian = user.role === 'LIBRARIAN';
    return this.prisma.borrowRequest.findMany({
      where: isLibrarian ? undefined : { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest #${id} not found`);
    }

    if (!Object.values(BorrowStatus).includes(dto.status)) {
      throw new BadRequestException(`Invalid borrow status: ${dto.status}`);
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : existing.dueDate ??
        new Date(existing.createdAt.getTime() + DEFAULT_BORROW_DAYS * 24 * 60 * 60 * 1000);

    const isReturning = dto.status === BorrowStatus.RETURNED;
    const returnedAt = isReturning
      ? dto.returnedAt
        ? new Date(dto.returnedAt)
        : existing.returnedAt ?? new Date()
      : existing.returnedAt;

    const fineAmount = isReturning
      ? calculateFine(dueDate, returnedAt, dto.ratePerDay ?? DEFAULT_RATE_PER_DAY)
      : existing.fineAmount;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnedAt,
        fineAmount,
      },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });
  }
}
