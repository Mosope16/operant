
- [x] Update Prisma schema (`Invitation` model, relations, enums) and `db push`
- [x] Install `tsx` and configure `package.json`
- [x] Create `prisma/seed/index.ts`
- [x] Create `prisma/seed/users.ts`
- [x] Create `prisma/seed/locations.ts`
- [x] Create `prisma/seed/assets.ts`
- [x] Create `prisma/seed/maintenance.ts`
- [x] Create `prisma/seed/work-orders.ts`
- [x] Create `prisma/seed/inventory.ts`
- [x] Create `prisma/seed/system.ts`
- [x] Run `npx prisma db push`
- [x] Update `prisma/seed/work-orders.ts` to attach mock checklists
- [x] Run `npx prisma db seed` to update database
- [x] Modify `src/app/actions/checklists.ts` server actions
- [x] Modify `src/components/work-orders/WorkOrderDetailClient.tsx` UI
- [x] Modify Work Order fetching query to include `checklistItems`
- [x] Verify checklist functionality in UI
- [x] Update `src/lib/services/email.service.ts` with `sendTeamInviteEmail` mock
- [x] Update `src/app/actions/team.ts` with thin server action wrappers
- [x] Create `InviteMemberDialog` component
- [x] Update `src/app/(app)/team/page.tsx` to list members and pending invitations (with resend/revoke buttons)
- [x] Create `src/app/accept-invite/page.tsx` with acceptance form
- [x] Update `walkthrough.md`

## Backend & Services
- [x] Implement robust `getWorkOrders` with limits/filters
- [x] Implement strict `updateWorkOrderStatus` transitions
- [x] Implement `assignWorkOrder` and `unassignWorkOrder`
- [x] Refactor `completeWorkOrder` to accept asset outcome status and separate planned vs used parts
- [x] Ensure Request → Work Order relationship exists in Prisma and services

## Server Actions
- [x] Create/Update `src/app/actions/work-orders.ts` for all UI mutations
- [x] Update `walkthrough.md`
