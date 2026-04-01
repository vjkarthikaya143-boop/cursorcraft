import { IsString, IsObject } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  text: string;

  @IsObject()
  position: {
    line: number;
    character: number;
  };
}
