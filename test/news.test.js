import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getNews, normalize } from '../src/lib/news.js';

const sample = JSON.parse(readFileSync(new URL('../src/data/news.sample.json', import.meta.url)));
const reply = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });
const on = { serviceId: 'farm', apiKey: 'dummy', sample };

test('設定が無ければ見本を新しい順に出す', async () => {
  const list = await getNews({ sample });
  assert.equal(list.length, 5);
  assert.deepEqual(list.map((n) => n.date), list.map((n) => n.date).toSorted().reverse());
});
test('設定が片方だけなら止める', async () => {
  await assert.rejects(getNews({ serviceId: 'farm', sample }), /2つとも/);
});
test('microCMS へ正しい宛先と鍵の見出しで聞く', async () => {
  let seen;
  await getNews({ ...on, fetcher: async (u, o) => { seen = [u, o.headers]; return new Response('{"contents":[]}'); } });
  assert.match(seen[0], /^https:\/\/farm\.microcms\.io\/api\/v1\/news\?/);
  assert.equal(seen[1]['X-MICROCMS-API-KEY'], 'dummy');
});
test('読めない時は空で上書きせず止める', async () => {
  await assert.rejects(getNews({ ...on, fetcher: reply({}, 401) }), /401/);
  await assert.rejects(getNews({ ...on, fetcher: reply({ message: 'x' }) }), /contents/);
});
test('日付は日本の日付にする', () => {
  assert.equal(normalize({ title: 'a', date: '2027-01-07T15:30:00.000Z' }).date, '2027-01-08');
});
test('題か日付が無い物は出さず、知らない種類と危ないリンクは直す', () => {
  assert.equal(normalize({ title: ' ', date: '2027-01-07' }), null);
  assert.equal(normalize({ title: 'a', date: 'いつか' }), null);
  const n = normalize({ title: 'a', date: '2027-01-07', kind: ['謎'], link: 'javascript:alert(1)' });
  assert.equal(n.kind, 'お知らせ'); assert.equal(n.link, '');
});
