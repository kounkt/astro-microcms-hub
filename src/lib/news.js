// お知らせを1か所で受け取る。microCMS の設定が在れば API から、無ければ見本のデータから。
export const KINDS = ['お知らせ', '催し', 'お休み'];
const LIMIT = 30;

/** 画面に出す前に、1件ずつ形をそろえる。題か日付が無い物は出さない。 */
export function normalize(item) {
  const title = String(item?.title ?? '').trim();
  const stamp = new Date(item?.date ?? item?.publishedAt ?? NaN);
  if (!title || Number.isNaN(stamp.getTime())) return null;
  // microCMS のセレクトは配列で届く
  const kind = [item.kind].flat()[0];
  // 日本の日付にする（UTC のままだと、朝9時前の投稿が前の日になる）
  const date = new Date(stamp.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
  const link = /^https:\/\//.test(item.link ?? '') ? item.link : '';
  return { id: String(item.id ?? ''), title, date, kind: KINDS.includes(kind) ? kind : KINDS[0], body: String(item.body ?? '').trim(), link };
}

export const sortNews = (list) =>
  list.map(normalize).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));

/**
 * 読めなかった時は例外で止める。公開の作業が失敗すれば、前のサイトがそのまま残る。
 * 空の一覧で上書きしないための決まり。
 */
export async function getNews({ serviceId, apiKey, sample, fetcher = fetch }) {
  if (!serviceId && !apiKey) return sortNews(sample.contents);
  if (!serviceId || !apiKey) throw new Error('MICROCMS_SERVICE_ID と MICROCMS_API_KEY は、2つとも入れてください');
  const url = `https://${serviceId}.microcms.io/api/v1/news?limit=${LIMIT}&orders=-publishedAt`;
  const res = await fetcher(url, { headers: { 'X-MICROCMS-API-KEY': apiKey }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`microCMS から読めませんでした（HTTP ${res.status}）`);
  const data = await res.json();
  if (!Array.isArray(data.contents)) throw new Error('microCMS の返事に contents がありません');
  return sortNews(data.contents);
}
