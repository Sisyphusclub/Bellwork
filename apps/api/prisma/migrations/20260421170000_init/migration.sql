CREATE TYPE "ProjectStatus" AS ENUM ('not_started', 'in_progress', 'completed');
CREATE TYPE "ProjectPriority" AS ENUM ('high', 'medium', 'low');
CREATE TYPE "ProjectAssignmentRole" AS ENUM ('project_manager', 'software_owner', 'software_participant', 'software_manager');

CREATE TABLE "ProjectGroup" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProjectGroup_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Team" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "User" (
  "id" UUID NOT NULL,
  "displayName" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Project" (
  "id" UUID NOT NULL,
  "projectGroupId" UUID NOT NULL,
  "responsibleTeamId" UUID NOT NULL,
  "projectName" TEXT NOT NULL,
  "releaseVersion" TEXT NOT NULL,
  "priority" "ProjectPriority" NOT NULL,
  "status" "ProjectStatus" NOT NULL,
  "progress" INTEGER NOT NULL,
  "plannedStartDate" DATE,
  "plannedEndDate" DATE,
  "actualStartDate" DATE,
  "actualEndDate" DATE,
  "remark" TEXT,
  "rowVersion" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deletedAt" TIMESTAMPTZ,
  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProjectAssignment" (
  "id" UUID NOT NULL,
  "projectId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "role" "ProjectAssignmentRole" NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProjectAssignment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProjectGroup_name_idx" ON "ProjectGroup" ("name");
CREATE INDEX "Team_name_idx" ON "Team" ("name");
CREATE INDEX "User_displayName_idx" ON "User" ("displayName");
CREATE INDEX "Project_updatedAt_idx" ON "Project" ("updatedAt");
CREATE INDEX "Project_projectGroupId_idx" ON "Project" ("projectGroupId");
CREATE INDEX "Project_responsibleTeamId_idx" ON "Project" ("responsibleTeamId");
CREATE INDEX "Project_status_idx" ON "Project" ("status");
CREATE INDEX "Project_priority_idx" ON "Project" ("priority");
CREATE UNIQUE INDEX "Project_active_business_key_unique" ON "Project" ("projectGroupId", "projectName", "releaseVersion") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "ProjectAssignment_projectId_userId_role_key" ON "ProjectAssignment" ("projectId", "userId", "role");
CREATE INDEX "ProjectAssignment_projectId_role_idx" ON "ProjectAssignment" ("projectId", "role");
CREATE INDEX "ProjectAssignment_role_userId_projectId_idx" ON "ProjectAssignment" ("role", "userId", "projectId");

ALTER TABLE "Project"
  ADD CONSTRAINT "Project_projectGroupId_fkey"
  FOREIGN KEY ("projectGroupId") REFERENCES "ProjectGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Project"
  ADD CONSTRAINT "Project_responsibleTeamId_fkey"
  FOREIGN KEY ("responsibleTeamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProjectAssignment"
  ADD CONSTRAINT "ProjectAssignment_projectId_fkey"
  FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectAssignment"
  ADD CONSTRAINT "ProjectAssignment_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
