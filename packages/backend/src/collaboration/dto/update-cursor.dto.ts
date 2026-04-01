import { IsNumber, IsString, IsOptional } from 'class-validator';

export class UpdateCursorDto {
  @IsNumber()
  cursorLine: number;

  @IsNumber()
  cursorCharacter: number;

  @IsOptional()
  @IsString()
  selectionStart?: string;

  @IsOptional()
  @IsString()
  selectionEnd?: string;
}
