# Block Academy

Minecraft Educationのブロックとレッドストーンを学ぶ非公式サイトです。設計書の教材数500問は目標値です。実機未検証の教材は公開画面に表示しません。

## 開発

```bash
npm ci
npm run dev
npm run check
```

ブラウザの操作テストは `npx playwright install chromium` の後に `npm run test:e2e` で実行できます。

開発サーバーの「教材レビュー」には実機確認待ちの問題を表示します。公開ビルドに出題しないことを `npm run validate:content` でも検査します。

## 公開

公開リポジトリ `block-academy` の Settings → Pages → Build and deployment を **GitHub Actions** に設定します。`main` にプッシュすると検証と公開が走ります。Vite の base は `/block-academy/`、遷移は HashRouter です。

各問題の確認後、JSONの `verification` に使用したMinecraft Educationのバージョン、日付、根拠と `verified` を記入してレビューを受けてください。ブラウザ保存の学習記録は端末ごとに独立しています。設定画面でJSONをバックアップできます。

実機確認を依頼する場合は [実機確認要請書](docs/DEVICE_VERIFICATION_REQUEST.md) を渡し、結果は [記録ガイド・Codex引継ぎ](docs/DEVICE_RESULT_GUIDE.md) に沿って報告してください。実機でのPASS判定だけでは問題を自動公開しません。

このサイトは非公式教材であり、Mojang・Microsoftの承認や提携を受けていません。
# 実機確認の反映

[2026-12-05の実機結果と公開判定](docs/DEVICE_RESULT_REVIEW_20261205.md)に、14問の確認状況、公開した３問の再現条件、次に必要な実験を記録しています。

