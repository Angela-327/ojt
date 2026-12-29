// YOUR tests. Add at least 5 tests here for rules that the provided tests do not cover.
// Give each test a name that says which rule it checks (see docs/booking-rules.md).
//
// Ideas: the 12-digit "91..." phone form; a hold placed exactly 60 minutes before
// the slot starts; the 23:00 slot at Vijay Nagar on a Friday (and that it does not
// exist on a Thursday); a phone whose hold limit frees up when one hold expires;
// releasing a hold twice; a released hold making the slot free again; the
// Christmas Day price of the Rau football pitch.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { slotAt, startServer } from './helpers/server.js';

let app;
before(async () => { app = await startServer('2026-12-17T10:00:00+05:30'); });
after(async () => { await app.close(); });

test('example: the health check answers', async () => {
  const res = await app.get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});

// C2: section 1, Vijay Nagar is open until 24:00 on Fridays and Saturdays.
test('section 1: VN-C1 on a Friday has the late 23:00-24:00 slot (18 slots)', async () => {
  const res = await app.get('/api/slots?pitch=VN-C1&date=2026-12-18');
  assert.equal(res.body.slots.length, 18);
  const late = slotAt(res.body, '23:00');
  assert.ok(late, '23:00 slot exists on Friday');
  assert.equal(late.end, '24:00');
  assert.equal(late.slotId, 'VN-C1-2026-12-18-23');
});

test('section 1: the late 23:00 slot at Vijay Nagar can be held on a Saturday', async () => {
  const res = await app.post('/api/holds', { slotId: 'VN-C2-2026-12-19-23', name: 'Mehul', phone: '9826012345' });
  assert.equal(res.status, 201);
  assert.equal(res.body.slotId, 'VN-C2-2026-12-19-23');
});

test('section 1: the 23:00 slot at Vijay Nagar does not exist on a Thursday (404 NO_SUCH_SLOT)', async () => {
  const res = await app.post('/api/holds', { slotId: 'VN-C1-2026-12-17-23', name: 'Mehul', phone: '9826012346' });
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NO_SUCH_SLOT');
});

test('section 1: lateClose is only for Vijay Nagar, Palasia on a Saturday still ends at 23:00', async () => {
  const res = await app.get('/api/slots?pitch=PL-F1&date=2026-12-19');
  assert.equal(res.body.slots.at(-1).start, '22:00');
  assert.equal(slotAt(res.body, '23:00'), undefined);
});

// C3: section 2, peak starts at 17:00 (inclusive), off-peak ends with the 16:00 slot.
test('section 2: on a Thursday the 17:00 cricket slot is peak (140000) and 16:00 is off-peak (80000)', async () => {
  const res = await app.get('/api/slots?pitch=VN-C1&date=2026-12-17');
  assert.equal(slotAt(res.body, '16:00').pricePaise, 80000);
  assert.equal(slotAt(res.body, '17:00').pricePaise, 140000);
  assert.equal(slotAt(res.body, '22:00').pricePaise, 140000);
});

test('section 2: holding the Thursday 17:00 slot charges the peak price', async () => {
  const res = await app.post('/api/holds', { slotId: 'VN-C2-2026-12-17-17', name: 'Owner', phone: '9826012347' });
  assert.equal(res.status, 201);
  assert.equal(res.body.amountPaise, 140000);
});
