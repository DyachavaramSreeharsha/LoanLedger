# LoanLedger

Loan eligibility checker, EMI calculator, amortization schedule, and repayment
tracker. Node/Express/MongoDB backend, React Native (Expo) frontend, all TypeScript.
No payment gateway — repayments are recorded directly to a local MongoDB instance.

**Frontend choice:** React Native (Expo) over plain React web, to match the target
role (React Native / MERN Developer) on the resume this assignment is based on.
Tested on an Android emulator.

## Setup — Backend

Requires MongoDB running locally (no managed/cloud DB).

```bash
cd backend
npm install
npm test        # verify EMI math passes before running the server
npm run dev     # starts API on http://localhost:4000
```

Health check: `http://localhost:4000/api/health` → `{"status":"ok"}`

## Setup — Frontend

```bash
cd frontend
npm install
npx expo start  # press 'a' for Android emulator
```

`BASE_URL` in `src/api/client.ts` is set to `http://10.0.2.2:4000/api` for the
Android emulator. Change to `http://localhost:4000/api` for iOS simulator or web.

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | /api/loans | Submit application, check eligibility, generate schedule |
| GET | /api/loans | List all loans |
| GET | /api/loans/:id | Get one loan with full schedule |
| GET | /api/loans/:id/summary | Paid/remaining totals and closed status |
| POST | /api/loans/:id/repayments | Record a repayment for a given month |

i have mentioned in `SUBMISSION_NOTES.md` for rounding approach and the four judgment-call
decisions from Section 4.

## Screenshots

In the `screenshots/` folder — it covers both eligibility flows, the full
schedule with month 24 closing at Rs.0, normal repayment, and the
out-of-order flagged repayment scenario.

