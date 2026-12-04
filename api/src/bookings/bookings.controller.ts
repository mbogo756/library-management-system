import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(
    @Req() req: { user: { id?: number; sub?: number; role: string } },
    @Body() dto: CreateBookingDto,
  ) {
    const userId = Number(req.user.id ?? req.user.sub);
    return this.bookingsService.create(userId, dto);
  }

  @Get()
  findAll(@Req() req: { user: { id?: number; sub?: number; role: string } }) {
    const userId = Number(req.user.id ?? req.user.sub);
    return this.bookingsService.findAll({ id: userId, role: req.user.role });
  }
}
