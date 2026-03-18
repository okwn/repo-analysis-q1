import { IsOptional, IsString, IsObject, IsArray } from "class-validator";

export class ReadmeAnalysisRequestDto {
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsObject()
  repositoryMetadata?: {
    owner?: string;
    name?: string;
    fullName?: string;
    defaultBranch?: string;
    description?: string;
  };

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fileList?: string[];
}
