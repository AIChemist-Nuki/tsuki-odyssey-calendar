import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { copy, feedUrl, preferredLanguage, upcomingReminders } from '../app.mjs';
import { buildCalendar } from './build-ics.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('feedUrl points to GitHub Pages ICS feeds', () => {
  assert.equal(feedUrl('en'), 'https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-en.ics');
  assert.equal(feedUrl('zh'), 'https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-zh.ics');
  assert.equal(feedUrl('other'), 'https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-en.ics');
});

test('preferredLanguage honors query param then browser language', () => {
  assert.equal(preferredLanguage('?lang=zh', ['en-US']), 'zh');
  assert.equal(preferredLanguage('?lang=en', ['zh-CN']), 'en');
  assert.equal(preferredLanguage('', ['zh-TW']), 'zh');
  assert.equal(preferredLanguage('', ['en-US', 'zh-CN']), 'en');
  assert.equal(preferredLanguage('', []), 'en');
});

test('committed ICS files match generator and follow RFC 5545', () => {
  for (const lang of ['en', 'zh']) {
    const file = readFileSync(resolve(root, `tsuki-odyssey-${lang}.ics`), 'utf8');
    assert.equal(file, buildCalendar(lang), `tsuki-odyssey-${lang}.ics is out of sync with build-ics.mjs`);
    assert.ok(!file.replaceAll('\r\n', '').includes('\n'), 'ICS must use CRLF line endings');
    assert.ok(!file.includes('ACTION:NONE'), 'ICS must not contain non-standard ACTION:NONE');
    for (const line of file.split('\r\n')) {
      assert.ok(Buffer.byteLength(line) <= 75, `Line exceeds 75 octets: ${line}`);
    }
    const reminders = upcomingReminders(file, new Date('2026-12-25T00:00:00Z'));
    assert.equal(reminders.length, 25);
    assert.equal(reminders[0].date.toISOString(), '2026-12-28T00:00:00.000Z');
    assert.equal(reminders[1].date.toISOString(), '2027-01-11T00:00:00.000Z');
  }
});

test('index.html data-text keys and app.mjs copy keys stay strictly in sync', () => {
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  const htmlKeys = new Set([...html.matchAll(/data-text="([^"]+)"/g)].map((m) => m[1]));
  const expectedZhKeys = new Set([...htmlKeys, ...Object.keys(copy.en)]);
  assert.deepEqual(new Set(Object.keys(copy.zh)), expectedZhKeys);
  for (const key of expectedZhKeys) {
    assert.ok(copy.zh[key].length > 0, `Empty zh copy for "${key}"`);
  }
});
