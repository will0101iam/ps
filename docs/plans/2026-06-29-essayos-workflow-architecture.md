# EssayOS Workflow Architecture Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the MVP workflow architecture: student profiles, embedded source materials, application targets, document generation, and student works.

**Architecture:** Keep the existing Next.js App Router and shared `SaasShell`. Add two Prisma models, `StudentApplicationTarget` and `StudentWork`, then expose small JSON APIs for targets and works. Frontend pages should show a real B2B SaaS workflow rather than placeholders.

**Tech Stack:** Next.js 16 App Router, React, TypeScript, Prisma, PostgreSQL, Vitest, Testing Library.

---

### Task 1: Navigation And Tests

**Files:**
- Modify: `apps/web/src/components/saas-shell.tsx`
- Modify: `apps/web/src/components/overview-dashboard.test.tsx`
- Modify: `apps/web/src/components/student-profile-workspace.test.tsx`

**Steps:**
1. Write failing tests that expect nav labels `总览 / 学生档案 / 文书生成 / 学生作品 / 用量 / 设置`.
2. Run `npm test -- src/components/overview-dashboard.test.tsx src/components/student-profile-workspace.test.tsx` and confirm failure.
3. Update `SaasShell` nav keys and labels.
4. Re-run the focused tests.

### Task 2: Data Model

**Files:**
- Modify: `apps/web/prisma/schema.prisma`
- Create: `apps/web/prisma/migrations/<timestamp>_add_application_targets_and_student_works/migration.sql`
- Modify: `apps/web/src/lib/api-types.ts`
- Modify: `apps/web/src/lib/api-serializers.ts`
- Modify: `apps/web/src/lib/student-service.ts`

**Steps:**
1. Add Prisma enums for application target status and student work type/status.
2. Add `StudentApplicationTarget` and `StudentWork` models with cascade relation to `Student`.
3. Update serializers so list/detail API includes `applicationTargetCount`, `workCount`, `applicationTargets`, and `works`.
4. Run `npm run db:generate`.

### Task 3: API Routes

**Files:**
- Create: `apps/web/src/app/api/students/[studentId]/targets/route.ts`
- Create: `apps/web/src/app/api/works/route.ts`

**Steps:**
1. Add GET/POST for per-student application targets.
2. Add GET/POST for global works.
3. Keep validation minimal and explicit.
4. Verify with build and UI tests.

### Task 4: Student Detail Workflow

**Files:**
- Modify: `apps/web/src/components/student-profile-workspace.tsx`
- Modify: `apps/web/src/components/student-profile-workspace.test.tsx`

**Steps:**
1. Change detail nav to `档案 / 来源材料 / 申请目标 / 学生作品`.
2. Add source materials panel using existing uploaded files.
3. Add application target creation form.
4. Add student works list for current student.
5. Run focused tests.

### Task 5: Works And Generation Pages

**Files:**
- Create: `apps/web/src/components/student-works-page.tsx`
- Create: `apps/web/src/components/generation-workspace.tsx`
- Modify: `apps/web/src/app/generation/page.tsx`
- Create: `apps/web/src/app/works/page.tsx`

**Steps:**
1. Implement global student works page with filters and cards.
2. Implement generation form: choose student, choose target, choose type, write instruction/content, save as work draft.
3. Update routes to use real components instead of placeholders.
4. Run full verification: `npm test`, `npm run lint`, `npm run build`, `git diff --check`.
