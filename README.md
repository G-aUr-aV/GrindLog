# GrindLog

GrindLog lets you log competitive programming problems, review progress, and generate coding digests. The React client runs alongside an Express API backed by MongoDB. [GrindLog Submit](https://github.com/G-aUr-aV/GrindLog-Submit) can save LeetCode problems from Chrome.

## Run locally

Install Node.js 24 and MongoDB, then clone this repository and run:

```sh
npm ci
npm ci --prefix client
npm ci --prefix server
npm run dev
```

Open http://localhost:3000. The API defaults to http://localhost:5000 and connects to `mongodb://localhost:27017/grindLog`. Set `MONGODB_URI` in `server/.env` for a different MongoDB instance, or set `REACT_APP_API_URL` in `client/.env` to change the API URL. Run the API on a trusted network because it has no built-in sign-in.

The manual digest in Analytics includes the full selected UTC calendar days. Digests optionally use `CEREBRAS_API_KEY` or `GEMINI_API_KEY` for analysis, `EMAIL_USER` and `EMAIL_PASS` for SMTP, and `DAILY_DIGEST_USERS` as a JSON array of recipients. The server writes local backups under `server/backups/`. Both credentials and backups belong outside Git.

## Verify

```sh
npm run build --prefix client
npm test --prefix client -- --watchAll=false --runInBand
node --test server/test/*.test.js
```

The tests use fixture responses and don't require MongoDB or provider credentials.
