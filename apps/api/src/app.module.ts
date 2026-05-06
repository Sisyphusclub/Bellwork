import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ReferenceDataModule } from './reference-data/reference-data.module';
import { ProjectsModule } from './projects/projects.module';

@Module({
  imports: [PrismaModule, ReferenceDataModule, ProjectsModule],
})
export class AppModule {}
