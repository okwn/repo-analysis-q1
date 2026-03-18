import { IsEnum } from "class-validator";

export enum ScheduleTypeDto {
  MANUAL = "MANUAL",
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
}

export class UpdateScheduleDto {
  @IsEnum(ScheduleTypeDto)
  scheduleType!: ScheduleTypeDto;
}
