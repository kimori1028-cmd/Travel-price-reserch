# 定時起動役（Cloudflare Workers）

GitHub Actions の `schedule` は使わず、ここから毎時 15 分（`prices-hourly`）と毎晩 3:00 JST（`prices-nightly`）に
`workflow_dispatch` で起動する。

- 理由: 公開リポジトリの予定実行は 60 日 push が無いと GitHub に止められる（2026-09-14 に実際に止まった）。
  また GitHub の予定実行は混む時間に飛ばされ、「毎時」が 1 日 5〜9 回、毎晩は 2.5〜3.5 時間遅れていた。
- 費用: Workers の無料プランで足りる（呼び出しは 1 日 25 回）。

## 置き直し・鍵の入れ替え

```bash
cd cloudflare
npx wrangler login              # 初回だけ
npx wrangler secret put GH_TOKEN  # fine-grained token（Travel-price-reserch だけ・Actions: Read and write）
npx wrangler deploy
```

ログは Cloudflare のダッシュボード → Workers → fusaki-price-cron → Logs。
鍵が切れると起動が 401 で失敗する（アプリの「更新」の日時が古くなる）ので、作り直して `secret put` し直す。
