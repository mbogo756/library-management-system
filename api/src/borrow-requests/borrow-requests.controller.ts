import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  BorrowRequestsService,
  type UpdateBorrowRequestStatusDto,
} from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(
    @Req() req: { user: { id?: number; sub?: number; role: string } },
    @Body() dto: CreateBorrowRequestDto,
  ) {
    const userId = Number(req.user.id ?? req.user.sub);
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get()
  findAll(@Req() req: { user: { id?: number; sub?: number; role: string } }) {
    const userId = Number(req.user.id ?? req.user.sub);
    return this.borrowRequestsService.findAll({ id: userId, role: req.user.role });
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
