import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateBookingDto {
  @ValidateIf((o) => !o.space)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  spaceId?: number;

  @ValidateIf((o) => !o.spaceId)
  @IsString()
  space?: string;

  @IsOptional()
  @IsString()
  date?: string;

  @IsString()
  startTime!: string;

  @IsString()
  endTime!: string;
}
