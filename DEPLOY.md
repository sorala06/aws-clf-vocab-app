# ローカル以外で使う方法

このアプリはNode.jsだけで動くので、Render、Railway、Fly.io、VPSなどに置けます。いちばん簡単なのは、GitHubにこのフォルダを置いてRenderでWebサービスとして起動する方法です。

## 先に決める秘密情報

公開URLに置く場合は、Notionトークンに加えて `APP_PASSWORD` を必ず設定してください。これを設定すると、画面でアプリ用パスワードを入力した人だけがNotionへ追加できます。

必要な環境変数:

```env
NOTION_TOKEN=Notionのアクセストークン
NOTION_TARGET_ID=e87daa46cbb0440e8ed6c2fb735d4566
NOTION_PARENT_TYPE=database
NOTION_WORD_PROP=用語
NOTION_MEANING_PROP=意味
NOTION_CATEGORY_PROP=カテゴリ
NOTION_MEMO_PROP=メモ
NOTION_SOURCE_PROP=出典
NOTION_DATE_PROP=最終更新
APP_PASSWORD=自分だけが知っているパスワード
HOST=0.0.0.0
PORT=3000
```

`NOTION_TOKEN` と `APP_PASSWORD` はGitHubに置かず、ホスティングサービスの環境変数画面に入れてください。

## Renderで動かす

1. このプロジェクトをGitHubリポジトリに置きます。
2. Renderで `New` → `Web Service` を選びます。
3. GitHubリポジトリを選びます。
4. RuntimeはDockerを選びます。`Dockerfile` はこのプロジェクトに入っています。
5. Environment Variablesに上の値を設定します。
6. Deployします。

デプロイ後にRenderのURLを開き、右上が `Notion接続準備OK` になれば接続できています。

## 使い方

公開URLを開いたら、`アプリ用パスワード` に `APP_PASSWORD` の値を入力して保存します。その後、`IAM` や `S3` などを入力して「調べて追加」を押します。

## 注意

- `.env` はローカル専用です。GitHubにアップロードしないでください。
- Notionトークンが漏れた場合は、Notion開発者画面でトークンを再発行してください。
- 公開URLを友人や別端末から使う場合は、`APP_PASSWORD` も共有する必要があります。
