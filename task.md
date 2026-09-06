- [x] Update Prisma schema (`Invitation` model, relations, enums) and `db push`
- [x] Create `src/lib/services/team.service.ts` with business logic (invite, resend, revoke, accept)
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
