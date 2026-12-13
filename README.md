# CoreFlow

CoreFlow builds workouts from a training goal, equipment, focus areas, and session length. It saves workouts, personal records, and profile settings in PostgreSQL.

## Run the offline demo

Use Node.js 22 or 24, npm, a local PostgreSQL server with the PostgreSQL client tools, and Chrome. No Docker, external accounts, payment credentials, or hosted database are required. Use fictional data only.

1. Start PostgreSQL and create a dedicated database once. Use a fresh checkout without other environment files.

   ```sh
   createdb -h 127.0.0.1 coreflow_offline
   ```

2. Install the locked packages from your npm mirror. If your npm cache is already populated for this OS and CPU, add `--offline`. A completely empty cache requires an npm mirror or a preparatory install.

   ```sh
   npm ci --ignore-scripts --no-audit --no-fund
   ```

3. Initialize the demo, build it, and bind the server to loopback.

   ```sh
   npm run setup:offline
   npm run build
   npm start -- --hostname 127.0.0.1
   ```

4. Open [CoreFlow](http://localhost:3000) using the hostname `localhost` for the entire session. Select **Get Started** and sign in as `demo@example.test` with `demo-only`. This is a fictional fixture. Use **New Workout** to create a plan and **Progress** to inspect the saved totals.

To resume after a restart, start PostgreSQL and run the same start command. For development use `npm run dev -- --hostname 127.0.0.1` instead. Do not run both servers on the same port.

### Local configuration

Setup creates a private, ignored `.env` from [.env.example](.env.example) with a random session secret if no `.env` exists. It never replaces an existing file. The example uses the current local PostgreSQL role on port 5432. For a different role or port, set `POSTGRES_URL_NON_POOLING` in the local `.env` and rerun setup. Use the same connection throughout. Never upload your `.env`, a database dump, or real credentials.

Offline setup accepts only a loopback PostgreSQL URL for `coreflow_offline` without query parameters. It applies the two checked-in SQL migrations together on a blank database. Reruns keep existing workouts, settings and accounts. Use a new database for this demo, separate from any database managed by Prisma Migrate. Do not run the legacy production seed scripts.

The app uses system fonts and avatar initials. Offline mode uses the local credentials provider, bypasses the unfinished signup screen, and makes no Google or payment requests. The subscription display, notification preferences and dashboard example chart are illustrative. The Progress page calculates totals from saved workouts. Saving a plan counts it as a workout in this version.

### Verification

Keep the production server running and use a second terminal in the same checkout.

```sh
npm run lint
npm run typecheck
npm run test:offline
```

The browser check uses installed Chrome through Playwright Core. Set `CHROME_BIN` to the bundled Chrome executable if it is outside the standard location. The check rejects requests to any other origin, checks authentication and invalid inputs, saves one workout, verifies progress, edits and restores the demo profile name, then signs out. Each successful run leaves its new workout in the demo database.

## Implementation

Next.js 15, TypeScript, React, Tailwind CSS, NextAuth, and PostgreSQL. Prisma's [JavaScript client engine](https://www.prisma.io/docs/orm/v6/prisma-client/setup-and-configuration/no-rust-engine) uses the PostgreSQL driver adapter. The install command skips package lifecycle downloads. Setup and builds explicitly generate the client with the npm-provided tools.

## License

[MIT](LICENSE)
