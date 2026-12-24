# PPOS v2.1 — Email login patch

For the PPOS v2.1 backend with all five original migrations applied, including merchant sessions. This intentionally changes the user sign-in identifier from username to email, while keeping the two-step merchant + user login.

The archive contains only the changed source/test files and one added migration. It does not replace settings routes, environment files, node_modules, package.json, or the earlier migrations. Review any local changes in the included files before replacing them.

## Apply safely to the development database

1. Stop the backend and back up the database. Verify that the project DATABASE_URL points at the intended database. Do not run migrate reset or rerun seed on an existing database.
2. Copy the patch files into the backend project. Run `node scripts/prepare-user-emails.js` **before** the migration. It prints account IDs, merchant codes, old user identifiers, and the proposed email; all invalid identifiers require explicit mapping. Exit code 1 in dry run means action is required.
3. Create a JSON mapping file outside the Git repository (keys are existing user IDs, values are their agreed email sign-in identifiers). Demo seed account John should use john@example.com in both demo merchants if the existing legacy test scripts will be used. The same email is permitted across merchants. Do not invent email addresses for real accounts.
4. Validate using `node scripts/prepare-user-emails.js ~/ppos-email-map.json`. When all rows are valid, run `node scripts/prepare-user-emails.js ~/ppos-email-map.json --apply`. If no mappings are needed, `node scripts/prepare-user-emails.js --apply` is enough. This step updates only old username values transactionally; the old column is limited to 100 characters. The new email column supports 254.
5. Run `npm run db:deploy`, `npm run db:generate`, and `npm run db:validate`. If migration fails, do not reset. Inspect the issue and preserve the database.
6. Start the backend, and change frontend request and DTO references from username to email. Merchant login stays code/password. Log out and use the new email/password for user login.

## API contract

- POST /api/auth/merchant/register: {code, name, merchantPassword, email, displayName, adminPassword}
- POST /api/auth/user/login (merchant token): {email, password}
- GET /api/auth/me: user.email instead of user.username
- GET /api/users and create/update users: email instead of username
- Email is trimmed and lowercased. Unique by (merchantId, email), not globally.
- Changing an existing user's email via management API revokes their user sessions (merchant sessions stay).
- Receipt cashier fallback is "พนักงาน" rather than leaking a user's email if no display name is set. Existing historical order cashier snapshots are unchanged.
- This patch does not verify mailbox ownership or send password-reset emails.

The database migration renames the column and index, preserves IDs, password hashes, roles and foreign-key references, and refuses unmapped legacy usernames. Old non-email logins stop working. Do not re-run seed to perform this change: seed may reset existing demo passwords.

## Tests

- `npm test`
- `node scripts/test-email-auth.js` (development environment; creates and removes test-only merchants)
- `PPOS_TEST_CONCURRENCY=true npm run test:pos`
- With the dev server running and demo accounts mapped to john@example.com using their existing seed passwords: `npm run test:auth`

The local test harness uses disposable PGlite, not the user's actual Docker PostgreSQL. Prisma schema validation passed; 11 unit tests, 23 email HTTP assertions, 70 POS HTTP assertions, and the non-race auth regressions passed. The existing concurrent merchant-login/logout test reported P2039 in the disposable harness in both the unchanged v2.1 baseline and this patch. Rerun the suite against the actual PostgreSQL development instance.
