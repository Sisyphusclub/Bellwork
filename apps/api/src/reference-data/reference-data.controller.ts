import { Controller, Get, Query } from '@nestjs/common';
import type { LookupResponse } from '@project-management/contracts';
import { ReferenceDataService } from './reference-data.service';
import { LookupQueryDto } from '../projects/dto/lookup-query.dto';

@Controller()
export class ReferenceDataController {
  constructor(private readonly referenceDataService: ReferenceDataService) {}

  @Get('project-groups')
  getProjectGroups(@Query() query: LookupQueryDto): Promise<LookupResponse> {
    return this.referenceDataService.getProjectGroups(query);
  }

  @Get('teams')
  getTeams(@Query() query: LookupQueryDto): Promise<LookupResponse> {
    return this.referenceDataService.getTeams(query);
  }

  @Get('users')
  getUsers(@Query() query: LookupQueryDto): Promise<LookupResponse> {
    return this.referenceDataService.getUsers(query);
  }
}
