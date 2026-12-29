# Central document numbering

This Worker reserves document numbers in one Cloudflare D1 database. The
single `INSERT ... ON CONFLICT ... RETURNING` statement increments the shared
counter atomically, so concurrent requests receive different numbers.

## Deploy

The production database and Worker are provisioned in the Cloudflare account.
The database ID and Worker URL below are set in this repository. For future
CLI deployments, install Wrangler, sign in to that Cloudflare account, and
from this directory apply the migration and deploy:

   ```powershell
   npx wrangler d1 migrations apply training-request-numbering --remote
   npx wrangler deploy
   ```

The requester page calls
`https://training-request-numbering.fundfarm060909.workers.dev/next`.

The Worker accepts requests from `https://training-request-th.github.io`.
It returns a `TRQ YY-NNN` document number and keeps a separate sequence for
each Buddhist calendar year. The form does not issue a new document number
from browser storage anymore.
