# Submission Notes

**1. EMI result.** P=Rs.5,00,000, 10% annual, 24 months → Rs.23,072. Within the
expected Rs.22,900–23,200 range. Verified via `npm test` and confirmed live on
an Android emulator.

**2. Rounding.** All money stored as integer paise to avoid float drift across
24+ months. EMI rounds to the nearest whole rupee. Final month pays the exact
remaining balance instead of the regular EMI, so the schedule always closes at
exactly Rs.0. Confirmed live — month 24 showed Rs.0, month 24's EMI (Rs.23,084.25)
absorbed the rounding difference from prior months.

**3. The four Section 4 decisions.**
Monthly income = gross, as-stated. Mismatched repayment = flagged for review,
schedule left untouched. Out-of-order payment = allowed but flagged (confirmed
live — month 3 paid while month 2 unpaid came back flagged with note "Out of
order: month(s) 2 still unpaid"). Already-paid month = rejected with HTTP 409
(implemented, not re-verified live before submission).

**4. What wasn't fully tested.** Automated tests pass 7/7 including the FRD's
own example numbers. Live end-to-end verified on Android emulator: both
eligibility cases, schedule generation, normal repayment, out-of-order repayment.
The already-paid rejection path exists in code but wasn't independently
re-confirmed live before submission.