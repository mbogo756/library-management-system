import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @ValidateIf((o) => !o.bookIds || o.bookIds.length === 0)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId?: number;

  @ValidateIf((o) => !o.bookId)
  @IsArray()
  @ArrayMinSize(1)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds?: number[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
