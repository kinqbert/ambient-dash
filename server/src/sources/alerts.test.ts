import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize, summarizeFallback } from './alerts';

const base = { alert_type: 'air_raid', finished_at: null, started_at: '2026-11-30T17:10:00.000Z' };

test('clear when nothing in the oblast', () => {
  const s = summarize([{ ...base, location_title: 'Київська область', location_type: 'oblast', location_oblast_uid: '14' }], '27');
  assert.equal(s.status, 'clear');
  assert.equal(s.since, null);
});

test('oblast-wide alert is active, with the earliest start', () => {
  const s = summarize(
    [
      { ...base, location_title: 'Львівська область', location_title_en: 'Lviv Oblast', location_type: 'oblast', location_oblast_uid: '27' },
      { ...base, started_at: '2026-11-30T17:05:00.000Z', location_title: 'Стрийський район', location_type: 'raion', location_oblast_uid: 27 },
    ],
    '27',
  );
  assert.equal(s.status, 'active');
  assert.equal(s.since, '2026-11-30T17:05:00.000Z');
  assert.equal(s.region, 'Lviv Oblast');
});

test('raion-only alert is partial and names the areas', () => {
  const s = summarize([{ ...base, location_title: 'Стрийський район', location_title_en: 'Stryi Raion', location_type: 'raion', location_oblast_uid: '27' }], '27');
  assert.equal(s.status, 'partial');
  assert.deepEqual(s.areas, ['Stryi Raion']);
});

test('ignores non-air-raid alert types', () => {
  const s = summarize([{ ...base, alert_type: 'artillery_shelling', location_title: 'Львівська область', location_type: 'oblast', location_oblast_uid: '27' }], '27');
  assert.equal(s.status, 'clear');
});

test('keyless feed: clear and active (Kyiv wall time → ISO)', () => {
  const clear = summarizeFallback({ states: { 'Львівська область': { alertnow: false, changed: '2026-11-30 20:01:27' } } }, 'Львівська область', 'Lviv Oblast');
  assert.equal(clear.status, 'clear');
  const active = summarizeFallback({ states: { 'Львівська область': { alertnow: true, changed: '2026-11-30 18:49:28' } } }, 'Львівська область', 'Lviv Oblast');
  assert.equal(active.status, 'active');
  assert.equal(active.since, '2026-11-30T16:49:00.000Z'); // UTC+2 in winter
});
