import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreatePostDto {

  @ApiProperty()
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty({ example: 'Content' })
  @IsString()
  @MinLength(10)
  content: string;
}
