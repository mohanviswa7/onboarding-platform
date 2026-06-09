import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString, ArrayNotEmpty } from 'class-validator';

export class CreatePostingDto {
  @ApiProperty({ example: 'Frontend Engineer' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Build onboarding components and student communication flows.' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: ['React', 'TypeScript', 'PostgreSQL'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  requiredSkills!: string[];

  @ApiProperty({ example: 'recruiter-1' })
  @IsString()
  @IsNotEmpty()
  recruiterId!: string;

  @ApiPropertyOptional({ example: 'Remote' })
  @IsString()
  @IsOptional()
  location?: string;
}
