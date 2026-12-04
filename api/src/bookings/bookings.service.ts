import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

function combineDateAndTime(timeOrDateTime: string, dateStr?: string): Date {
  const trimmed = timeOrDateTime.trim();

  if (trimmed.includes('T') || trimmed.includes('-')) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  const baseDate = dateStr?.trim() || new Date().toISOString().slice(0, 10);
  const normalizedTime = trimmed.length === 5 ? `${trimmed}:00` : trimmed;
  const combined = new Date(`${baseDate}T${normalizedTime}`);

  if (Number.isNaN(combined.getTime())) {
    throw new BadRequestException('Invalid date or time format');
  }

  return combined;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveSpace(dto: CreateBookingDto) {
    if (dto.spaceId !== undefined) {
      const space = await this.prisma.space.findUnique({
        where: { id: Number(dto.spaceId) },
      });
      if (!space) {
        throw new NotFoundException(`Space #${dto.spaceId} not found`);
      }
      return space;
    }

    if (dto.space) {
      const trimmed = dto.space.trim();
      const numericId = Number(trimmed);
      if (!Number.isNaN(numericId) && Number.isInteger(numericId) && numericId > 0) {
        const byId = await this.prisma.space.findUnique({ where: { id: numericId } });
        if (byId) return byId;
      }

      const normalizedName = trimmed.replace(/-/g, ' ');
      const byName = await this.prisma.space.findFirst({
        where: {
          OR: [
            { name: { equals: trimmed, mode: 'insensitive' } },
            { name: { equals: normalizedName, mode: 'insensitive' } },
          ],
        },
      });

      if (byName) return byName;

      // Auto-create space if a valid space name/slug from the UI is passed and doesn't exist yet
      return this.prisma.space.create({
        data: {
          name: normalizedName
            .split(' ')
            .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
            .join(' '),
          capacity: 4,
        },
      });
    }

    throw new BadRequestException('Provide spaceId or space');
  }

  async create(userId: number, dto: CreateBookingDto) {
    const start = combineDateAndTime(dto.startTime, dto.date);
    const end = combineDateAndTime(dto.endTime, dto.date);

    if (end <= start) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const space = await this.resolveSpace(dto);

    if (!space.isActive) {
      throw new ConflictException(`Space "${space.name}" is currently unavailable`);
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: space.id,
        status: BookingStatus.CONFIRMED,
        AND: [
          { startTime: { lt: end } },
          { endTime: { gt: start } },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        `Space "${space.name}" is already booked for the requested time slot`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: space.id,
        startTime: start,
        endTime: end,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });
  }

  async findAll(user: { id: number; role: string }) {
    const isLibrarian = user.role === 'LIBRARIAN';
    return this.prisma.booking.findMany({
      where: isLibrarian ? undefined : { userId: user.id },
      orderBy: { startTime: 'desc' },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });
  }
}
