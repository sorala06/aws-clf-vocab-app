# Notion AWS Cloud Practitioner 単語リスト帳

わからない語句を入力すると、意味を自動取得してNotionの単語リストに追加する小さなWebアプリです。AWS Cloud Practitionerでよく出る語句は内蔵 glossary を優先し、それ以外はWikipedia要約を取得します。

## Notionの準備

1. Notionで単語リスト用のデータベースを作ります。
2. 次の列を作ります。

| 列名 | 種類 |
| --- | --- |
| 用語 | タイトル |
| カテゴリ | セレクト |
| 意味 | テキスト |
| メモ | テキスト |
| 最終更新 | 日付 |
| 出典 | URL |

3. [Notion integrations](https://www.notion.so/my-integrations) で内部インテグレーションを作り、`Insert content` 権限を有効にします。
4. Notionの単語リストDB右上のメニューから、作成したインテグレーションを接続します。
5. `.env.example` を `.env` にコピーし、`NOTION_TOKEN` と `NOTION_TARGET_ID` を設定します。

`NOTION_TARGET_ID` はNotionのデータベースURL内の32文字IDです。列名を変えた場合は `.env` の `NOTION_*_PROP` も合わせて変えてください。

## 起動

Node.js 18以上が入っている場合:

```bash
npm start
```

Codex同梱Nodeを使う場合:

```bash
/Users/soratanaka/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.mjs
```

起動後、ブラウザで `http://localhost:3000` を開きます。

## 同じWi-Fiの別デバイスから使う

クラウドに公開せず、同じWi-Fiにいるスマホや別PCからだけ使う場合は、サーバーをLAN向けに起動します。

Node.js 18以上が入っている場合:

```bash
npm run start:lan
```

Codex同梱Nodeを使う場合:

```bash
HOST=0.0.0.0 /Users/soratanaka/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.mjs
```

次に、このMacのローカルIPアドレスを調べます。

macOSの `システム設定` → `Wi-Fi` → 接続中のネットワーク詳細 → `IPアドレス` を確認してください。たとえば `192.168.1.23` のような値です。

もう一台のデバイスで、同じWi-Fiに接続してから次のURLを開きます。

```text
http://このMacのIPアドレス:3000
```

例:

```text
http://192.168.1.23:3000
```

別デバイスから追加操作もできるので、LANで使う場合も `.env` に `APP_PASSWORD` を設定しておくのがおすすめです。

## 別の場所にある自分のデバイスから使う

別の場所から自分のもう一台のデバイスだけで使いたい場合は、TailscaleのようなプライベートVPNを使うのがおすすめです。アプリをインターネット全体に公開せず、自分のTailscaleアカウントに入っている端末だけからアクセスできます。

1. このMacと、もう一台のデバイスの両方にTailscaleを入れます。
2. 両方で同じTailscaleアカウントにログインします。
3. このMacでアプリをLAN向けに起動します。

```bash
HOST=0.0.0.0 /Users/soratanaka/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.mjs
```

4. Tailscale管理画面またはTailscaleアプリで、このMacのTailscale IPを確認します。`100.x.y.z` のようなアドレスです。
5. もう一台のデバイスで次を開きます。

```text
http://このMacのTailscale IP:3000
```

例:

```text
http://100.101.102.103:3000
```

この方法なら、外出先や別のネットワークにいても、Tailscaleにログインしている自分の端末からアクセスできます。Mac側のアプリサーバーは起動したままにしておく必要があります。

## ローカル以外で使う

公開URLで使う場合は [DEPLOY.md](/Users/soratanaka/Documents/Codex/2026-06-13/notion-aws-cloud-practitioner/DEPLOY.md) を見てください。`APP_PASSWORD` を設定すると、パスワードを知っている人だけがNotionへ追加できます。

## 使い方

入力欄に `IAM`、`VPC`、`責任共有モデル` などを入れて「調べて追加」を押すと、用語・カテゴリ・意味・メモ・最終更新・出典をNotionへ登録します。

## 参考にした公式仕様

- Notion APIのページ作成エンドポイントは `/v1/pages` で、親にデータソースまたはデータベースを指定してページを作成します。
- Notionの列はタイトル、リッチテキスト、セレクト、URL、日付などのプロパティ型として扱われます。
