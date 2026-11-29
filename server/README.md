# StayInn

## Hotel approval

New hotel registrations are stored as `pending`. Platform administrators can review
them through the `/admin/hotels` page or the `/api/admin/hotels/*` endpoints.
Configure initial administrators with a comma-separated `ADMIN_EMAILS` server
environment variable, or assign the `admin` role to a trusted user in the database.
Hotel owners can manage rooms only for their own approved hotels.

Before deploying this change against an existing database, run
`npm run migrate:hotel-approval` from `server/` once. The migration is idempotent
and marks hotels that do not yet have a status as approved.