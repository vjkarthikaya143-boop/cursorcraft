import { IsString, IsOptional, IsBoolean, MinLength } from 'class-validator';

export class CreateDocumentDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsOptional()
  @IsString()
  contentText?: string = '';

  @IsOptional()
  @IsString()
  contentHtml?: string = '';

  @IsOptional()
  @IsBoolean()
  public?: boolean = false;
}
