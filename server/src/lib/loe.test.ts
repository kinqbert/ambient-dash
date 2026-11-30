import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalize } from '../sources/outages';
import { kyivTime, parseQueue, type Schedule } from './loe';

// Shape copied from a real LOE schedule (30.11.2026), with 6.1/6.2 edited to cover more cases.
const html = `<div><p><b>Графік погодинних відключень на 30.11.2026</b></p>
<p><b>Інформація станом на 18:20 30.11.2026</b></p>
<p>Група 1.1. Електроенергії немає з 16:00 до 18:30.</p>
<p>Група 5.2. Електроенергія є.</p>
<p>Група 6.1. Електроенергії немає з 08:00 до 11:30, з 22:00 до 24:00.</p>
<p>Група 6.2. Електроенергії немає з 00:00 до 00:00.</p>
</div>`;
const schedule: Schedule = { date: '30.11.2026', asOf: '18:20 30.11.2026', html };
const iso = (d: Date) => d.toISOString();

test('kyivTime converts Kyiv wall time regardless of machine TZ', () => {
  assert.equal(iso(kyivTime('30.11.2026', '08:00')), '2026-11-30T06:00:00.000Z'); // winter, UTC+2
  assert.equal(iso(kyivTime('15.07.2026', '08:00')), '2026-07-15T05:00:00.000Z'); // summer, UTC+3
  assert.equal(iso(kyivTime('30.11.2026', '24:00')), '2026-11-30T22:00:00.000Z'); // = next midnight
  assert.equal(iso(kyivTime('28.03.2027', '04:00')), '2027-03-28T01:00:00.000Z'); // just after DST starts
});

test('parses multiple windows, including one ending at 24:00', () => {
  assert.deepEqual(parseQueue(schedule, '6.1').map((w) => [iso(w.start), iso(w.end)]), [
    ['2026-11-30T06:00:00.000Z', '2026-11-30T09:30:00.000Z'],
    ['2026-11-30T20:00:00.000Z', '2026-11-30T22:00:00.000Z'],
  ]);
});

test('"power is on" means no windows', () => {
  assert.deepEqual(parseQueue(schedule, '5.2'), []);
});

test('drops zero-length glitch windows ("з 00:00 до 00:00")', () => {
  assert.deepEqual(parseQueue(schedule, '6.2'), []);
});

test('fails loudly on a missing queue', () => {
  assert.throws(() => parseQueue(schedule, '7.1'), /Queue 7.1 not found/);
});

test('merges a window across midnight with the next day', () => {
  const tomorrow: Schedule = {
    date: '01.12.2026',
    asOf: null,
    html: '<p>Графік погодинних відключень на 01.12.2026</p><p>Група 6.1. Електроенергії немає з 00:00 до 02:00.</p>',
  };
  const merged = normalize([...parseQueue(schedule, '6.1'), ...parseQueue(tomorrow, '6.1')], Date.parse('2026-11-30T12:00:00Z'));
  assert.deepEqual(merged.map((w) => [iso(w.start), iso(w.end)]), [['2026-11-30T20:00:00.000Z', '2026-12-01T00:00:00.000Z']]);
});
