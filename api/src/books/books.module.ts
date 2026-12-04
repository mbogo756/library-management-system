import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { GenresModule } from '../genres/genres.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

@Module({
  imports: [PrismaModule, AuthModule, GenresModule],
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}