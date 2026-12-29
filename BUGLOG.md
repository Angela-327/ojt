# Bug log

Write one row per bug you fixed. A "bug" is one root cause; one complaint can point to two bugs,
and two complaints can point to the same bug.

| # | Complaint(s) | Symptom (what people saw) | Root cause (file, function, why it was wrong) | Fix | Test that proves it |
| --- | --- | --- | --- | --- | --- |

| 1 | C2 | Board at Vijay Nagar says "Fri-Sat open till 12". But the site does not show any 11 pm slot on Saturday. | src/slots.js, openHours(), it always used venue.closes ("23:00") and never read venue.lateClose (Fri/Sat until "24:00" in venues.json, rules §1) | If the date's weekday is in venue.lateClose.days, use lateClose.closes as the closing hour; otherwise use venue.closes | test/my-rules.test.js: "section 1: VN-C1 on a Friday has the late 23:00-24:00 slot (18 slots)". |

| 2 | C3 | A Thursday 5 pm game was charged Rs 800. 5 pm is peak, it should be Rs 1,400. | src/pricing.js, priceFor(), hour > 17 (peak starts 4pm)  | hour >= 17 (peak starts 5pm)  | test('section 2: on a Thursday the 17:00 cricket slot is peak (140000) and 16:00 is off-peak (80000)' |

| 3 | C5 | Typed my number as +91 98xxx xxxxx and it said "Please give a valid 10-digit Indian mobile number". It only worked when I removed +91.. | src/phone.js, normalisePhone(), only removed spaces, never removed hyphens or the +91 / 91 / 0 prefix  | Remove spaces and hyphens, then strip a leading +91, or 91 if 12 digits are left, or 0 if 11 are left | test('section 4: all documented phone formats (incl. +91 and 12-digit 91...) are accepted and stored as 10 digits' |



## The migration I added

File name, what it creates, and why a check in JavaScript alone could not stop double bookings.

## Replay results

- Self-check day 2026-11-28: paste the last line printed by `npm run replay -- data/replay-2026-11-28.jsonl`.
- Proof day 2026-12-05: paste the `fingerprint` line.

## One thing I learned

Two or three sentences.
