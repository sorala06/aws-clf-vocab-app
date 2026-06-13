import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(__dirname, "public");

loadEnv();

const config = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || "127.0.0.1",
  appPassword: process.env.APP_PASSWORD || "",
  notionToken: process.env.NOTION_TOKEN || "",
  notionTargetId: cleanId(process.env.NOTION_TARGET_ID || ""),
  parentType: process.env.NOTION_PARENT_TYPE || "database",
  props: {
    word: process.env.NOTION_WORD_PROP || "用語",
    meaning: process.env.NOTION_MEANING_PROP || "意味",
    category: process.env.NOTION_CATEGORY_PROP || "カテゴリ",
    memo: process.env.NOTION_MEMO_PROP || "メモ",
    source: process.env.NOTION_SOURCE_PROP || "出典",
    date: process.env.NOTION_DATE_PROP || "最終更新"
  }
};

const AWS_TERMS = new Map([
  ["ec2", entry("Amazon EC2", "AWS上で仮想サーバーを起動・管理できるサービス。必要な時だけ計算リソースを使えるため、Webサーバーやアプリ実行基盤として使われます。", "コンピューティング", "https://aws.amazon.com/ec2/")],
  ["s3", entry("Amazon S3", "オブジェクトストレージサービス。画像、ログ、バックアップなどのファイルを高耐久で保存し、バケット単位で管理します。", "ストレージ", "https://aws.amazon.com/s3/")],
  ["iam", entry("AWS IAM", "ユーザー、ロール、ポリシーでAWSリソースへのアクセス権限を管理するサービス。最小権限の原則が重要です。", "セキュリティ", "https://aws.amazon.com/iam/")],
  ["vpc", entry("Amazon VPC", "AWS内に自分専用の仮想ネットワークを作るサービス。サブネット、ルートテーブル、セキュリティグループなどで通信を制御します。", "ネットワーク", "https://aws.amazon.com/vpc/")],
  ["rds", entry("Amazon RDS", "MySQL、PostgreSQLなどのリレーショナルデータベースをマネージドで運用できるサービス。バックアップやパッチ適用をAWSが支援します。", "データベース", "https://aws.amazon.com/rds/")],
  ["lambda", entry("AWS Lambda", "サーバー管理なしでコードを実行できるサーバーレスコンピューティングサービス。イベントに応じて自動実行され、実行時間に応じて課金されます。", "コンピューティング", "https://aws.amazon.com/lambda/")],
  ["cloudfront", entry("Amazon CloudFront", "世界中のエッジロケーションからコンテンツを配信するCDN。WebサイトやAPIの高速化に使います。", "ネットワーク", "https://aws.amazon.com/cloudfront/")],
  ["route 53", entry("Amazon Route 53", "DNS、ドメイン登録、ヘルスチェックを提供するサービス。ドメイン名をAWSリソースなどに紐づけます。", "ネットワーク", "https://aws.amazon.com/route53/")],
  ["cloudwatch", entry("Amazon CloudWatch", "メトリクス、ログ、アラームでAWSリソースやアプリを監視するサービス。運用状況の可視化に使います。", "運用", "https://aws.amazon.com/cloudwatch/")],
  ["cloudtrail", entry("AWS CloudTrail", "AWSアカウント内のAPI操作履歴を記録する監査サービス。誰が何をしたかを追跡できます。", "セキュリティ", "https://aws.amazon.com/cloudtrail/")],
  ["well-architected framework", entry("AWS Well-Architected Framework", "AWS上で安全・高信頼・効率的なシステムを設計するためのベストプラクティス集。試験では柱の理解が重要です。", "設計原則", "https://aws.amazon.com/architecture/well-architected/")],
  ["shared responsibility model", entry("責任共有モデル", "AWSと利用者がセキュリティや運用責任を分担する考え方。AWSはクラウドのセキュリティ、利用者はクラウド内のセキュリティを主に担当します。", "セキュリティ", "https://aws.amazon.com/compliance/shared-responsibility-model/")],
  ["availability zone", entry("Availability Zone", "1つのAWSリージョン内にある独立したデータセンター群。複数AZに配置すると可用性を高められます。", "グローバルインフラ", "https://aws.amazon.com/about-aws/global-infrastructure/regions_az/")],
  ["region", entry("AWSリージョン", "AWSがサービスを提供する地理的なエリア。レイテンシー、法規制、利用可能サービス、料金を考えて選びます。", "グローバルインフラ", "https://aws.amazon.com/about-aws/global-infrastructure/regions_az/")],
  ["elastic load balancing", entry("Elastic Load Balancing", "複数のターゲットにトラフィックを分散するサービス。可用性とスケーラビリティ向上に使います。", "ネットワーク", "https://aws.amazon.com/elasticloadbalancing/")],
  ["auto scaling", entry("AWS Auto Scaling", "需要に合わせてリソース数を自動で増減させる仕組み。コスト最適化と可用性維持に役立ちます。", "運用", "https://aws.amazon.com/autoscaling/")],
  ["dynamodb", entry("Amazon DynamoDB", "フルマネージドのNoSQLデータベース。低レイテンシーでスケールしやすく、キー・バリュー型の用途に向きます。", "データベース", "https://aws.amazon.com/dynamodb/")],
  ["sns", entry("Amazon SNS", "Pub/Sub型のメッセージ通知サービス。メール、SMS、HTTPエンドポイント、SQSなどに通知を配信できます。", "アプリ統合", "https://aws.amazon.com/sns/")],
  ["sqs", entry("Amazon SQS", "フルマネージドのメッセージキューサービス。処理を非同期化し、システム間の疎結合を作れます。", "アプリ統合", "https://aws.amazon.com/sqs/")],
  ["kms", entry("AWS KMS", "暗号化キーを作成・管理するサービス。S3やEBSなど多くのAWSサービスの暗号化と連携します。", "セキュリティ", "https://aws.amazon.com/kms/")]
]);

function entry(title, meaning, category, source) {
  return { title, meaning, category, source };
}

function loadEnv() {
  const envPath = join(__dirname, ".env");
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (!process.env[key]) process.env[key] = rest.join("=").trim();
  }
}

function cleanId(id) {
  return id.replace(/-/g, "").trim();
}

function normalizeTerm(term) {
  return term.trim().replace(/\s+/g, " ");
}

function lookupAwsTerm(term) {
  const key = normalizeTerm(term).toLowerCase();
  return AWS_TERMS.get(key) || AWS_TERMS.get(key.replace(/^amazon |^aws /, ""));
}

async function defineTerm(term) {
  const normalized = normalizeTerm(term);
  const aws = lookupAwsTerm(normalized);
  if (aws) {
    return {
      term: aws.title,
      meaning: aws.meaning,
      category: aws.category,
      source: aws.source,
      memo: "AWS Cloud Practitioner学習用の要点として追加しました。"
    };
  }

  const wiki = await fetchWikiSummary(normalized, "ja").catch(() => null)
    || await fetchWikiSummary(normalized, "en").catch(() => null);

  if (wiki) {
    return {
      term: wiki.title || normalized,
      meaning: wiki.extract,
      category: "調査語句",
      source: wiki.content_urls?.desktop?.page || wiki.url || "",
      memo: "Wikipedia要約から取得しました。AWS試験範囲との関係は復習時に確認してください。"
    };
  }

  return {
    term: normalized,
    meaning: "自動検索で明確な説明を取得できませんでした。AWS公式ドキュメントや講座教材で確認して、メモ欄を追記してください。",
    category: "要確認",
    source: "",
    memo: "未確認語句として追加しました。"
  };
}

async function fetchWikiSummary(term, lang) {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}`;
  const response = await fetch(url, {
    headers: { "User-Agent": "NotionAwsVocabApp/1.0" }
  });
  if (!response.ok) return null;
  const data = await response.json();
  if (!data.extract || data.type === "disambiguation") return null;
  return data;
}

async function addToNotion(definition) {
  if (!config.notionToken || !config.notionTargetId) {
    throw new Error(".env に NOTION_TOKEN と NOTION_TARGET_ID を設定してください。");
  }

  const parent = config.parentType === "data_source"
    ? { data_source: { id: config.notionTargetId } }
    : { database_id: config.notionTargetId };

  const body = {
    parent,
    properties: {
      [config.props.word]: { title: [{ text: { content: definition.term } }] },
      [config.props.meaning]: { rich_text: [{ text: { content: definition.meaning.slice(0, 1900) } }] },
      [config.props.category]: { select: { name: definition.category } },
      [config.props.memo]: { rich_text: [{ text: { content: definition.memo || "" } }] },
      [config.props.date]: { date: { start: new Date().toISOString().slice(0, 10) } }
    }
  };

  if (definition.source) {
    body.properties[config.props.source] = { url: definition.source };
  }

  const response = await notionFetch("/v1/pages", {
    method: "POST",
    body: JSON.stringify(body)
  });
  return response;
}

function isAuthorized(req) {
  if (!config.appPassword) return true;
  return req.headers["x-app-password"] === config.appPassword;
}

async function notionFetch(path, options = {}) {
  const response = await fetch(`https://api.notion.com${path}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${config.notionToken}`,
      "Content-Type": "application/json",
      "Notion-Version": "2022-06-28",
      ...(options.headers || {})
    }
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const message = data.message || `Notion API error (${response.status})`;
    throw new Error(message);
  }
  return data;
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = normalize(join(publicDir, pathname));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const body = await readFile(filePath);
    res.writeHead(200, { "Content-Type": contentType(filePath) });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}

function contentType(path) {
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8"
  }[extname(path)] || "application/octet-stream";
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/config") {
      sendJson(res, 200, {
        notionConfigured: Boolean(config.notionToken && config.notionTargetId),
        passwordRequired: Boolean(config.appPassword),
        parentType: config.parentType,
        targetId: config.notionTargetId ? `${config.notionTargetId.slice(0, 6)}...` : ""
      });
      return;
    }

    if (req.method === "POST" && req.url === "/api/define") {
      if (!isAuthorized(req)) {
        sendJson(res, 401, { error: "アプリ用パスワードを入力してください。" });
        return;
      }
      const { term } = await readJson(req);
      if (!term || !term.trim()) {
        sendJson(res, 400, { error: "語句を入力してください。" });
        return;
      }
      sendJson(res, 200, await defineTerm(term));
      return;
    }

    if (req.method === "POST" && req.url === "/api/add") {
      if (!isAuthorized(req)) {
        sendJson(res, 401, { error: "アプリ用パスワードを入力してください。" });
        return;
      }
      const { term } = await readJson(req);
      if (!term || !term.trim()) {
        sendJson(res, 400, { error: "語句を入力してください。" });
        return;
      }
      const definition = await defineTerm(term);
      const notionPage = await addToNotion(definition);
      sendJson(res, 200, {
        definition,
        notionUrl: notionPage.url
      });
      return;
    }

    await serveStatic(req, res);
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Unexpected error" });
  }
});

server.listen(config.port, config.host, () => {
  console.log(`AWS vocabulary app: http://${config.host}:${config.port}`);
});
