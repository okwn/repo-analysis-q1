import { IsString, IsOptional } from "class-validator";

export class RepositoryResponseDto {
  id!: string;
  workspaceId?: string;
  owner!: string;
  name!: string;
  fullName!: string;
  defaultBranch!: string;
  url!: string;
  description?: string;
  stars?: number;
  lastSyncedAt?: string;
  scheduleType!: string;
  nextRunAt?: string;
  lastRunAt?: string;
  createdAt!: string;
}

export class RepositoryQueryDto {
  @IsOptional()
  @IsString()
  workspaceId?: string;
}
