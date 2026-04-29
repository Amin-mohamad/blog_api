import { Type } from 'class-transformer';
import { IsOptional, IsString, Min } from 'class-validator';

export class QueryPostDto {

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;
}
