# astro-microcms-hub

馬とくらす学びの場を想定した、1ページのトップの見本です。Astro で書き出し、お知らせだけを microCMS から受け取ります。

- 画面：https://chiero.jp/works/dev/ranch/
- お知らせの更新を試す頁：https://chiero.jp/works/dev/ranch/update/

牧場は架空で、写真は生成した画像です。公開中の見本は、microCMS と同じ形の仮のデータ（`src/data/news.sample.json`）を表示しています。

## 動かす

Node.js 22.23.4 以上。

```bash
npm ci
npm test
npm run dev
```

## 直す場所

| 変えたい物 | ファイル |
|---|---|
| 牧場の名前、見出し、6つの入口の文と行き先 | `src/data/site.js` |
| 写真 | `src/images/` |
| お知らせ | microCMS の画面（下） |

入口の `url` に note・公式LINE・予約サイト・応募フォームの URL を入れると、その先へ移ります。空の間は、行き先の説明だけを出します。

## microCMS

API 名は `news`（リスト形式）。欄は次の5つです（ふだん入れるのは上の4つ）。

| 欄 | ID | 種類 | 必須 |
|---|---|---|---|
| 題 | `title` | テキスト | はい |
| 日付 | `date` | 日時 | はい |
| 種類 | `kind` | セレクト（お知らせ・催し・お休み） | はい |
| 本文 | `body` | テキストエリア | いいえ |
| くわしい頁 | `link` | テキスト（https:// で始まる URL） | いいえ |

`.env.example` を `.env` に写し、サービスIDと、**読み取り（GET）だけを許可した** API キーを入れます。`.env` は Git に入りません。鍵は書き出しの時だけ使い、公開するファイルには入りません。

microCMS から読めなかった時は、書き出しを失敗で止めます。空の一覧で上書きせず、前に公開したサイトを残すためです。

## 公開（Cloudflare Pages の例）

1. GitHub のリポジトリをつなぐ。ビルドの命令は `npm run build`、書き出し先は `dist`。
2. 環境変数に `SITE_URL`（例 `https://example.com`）、`SITE_BASE`（`/`）、`MICROCMS_SERVICE_ID`、`MICROCMS_API_KEY` を入れる。
3. Cloudflare Pages の Deploy Hook を作り、その URL を microCMS の Webhook に入れる。お知らせを公開すると、サイトが作り直される。
4. 古いサイトから移る時は、`docs/_redirects.example` を行き先に合わせて直し、`public/_redirects` に置く。
5. 公開する時に `src/layouts/Base.astro` の `noindex` と、2つの頁の「これは見本です」の行を消す。

スタッフの方向けの手順は [docs/UPDATE_GUIDE.md](docs/UPDATE_GUIDE.md) です。

## 確かめた事と、まだの事

- 試験6件：並び順、日本の日付、設定もれ、読めない時に止まる事、宛先と鍵の見出し、題や日付が無い物と危ないリンクの扱い。
- 実際の microCMS と Cloudflare Pages への接続は、この見本では行っていません。接続の試験は、返事をまねた物で行っています。
- `npm audit` は、Astro が画像の圧縮に使う部品（svgo → css-what）に中程度の指摘を出します。書き出しの時だけ動く部品で、公開するファイルには入りません。

MIT License
