const form = document.querySelector("#termForm");
const input = document.querySelector("#termInput");
const message = document.querySelector("#message");
const status = document.querySelector("#configStatus");
const passwordForm = document.querySelector("#passwordForm");
const passwordInput = document.querySelector("#passwordInput");
const result = document.querySelector("#result");
const resultTerm = document.querySelector("#resultTerm");
const resultMeaning = document.querySelector("#resultMeaning");
const resultCategory = document.querySelector("#resultCategory");
const resultSource = document.querySelector("#resultSource");

let passwordRequired = false;
let appPassword = localStorage.getItem("awsVocabAppPassword") || "";

setMessage("語句を入力すると、意味を調べてNotionへ追加します。");
loadConfig();

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  appPassword = passwordInput.value;
  localStorage.setItem("awsVocabAppPassword", appPassword);
  setMessage("アプリ用パスワードを保存しました。", "success");
  input.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const term = input.value.trim();
  if (!term) return;

  setBusy(true);
  setMessage("意味を調べています...");

  try {
    const response = await fetch("/api/add", {
      method: "POST",
      headers: requestHeaders(),
      body: JSON.stringify({ term })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "追加に失敗しました。");

    renderDefinition(data.definition);
    setMessage(`Notionに追加しました: ${data.definition.term}`, "success");
    input.value = "";
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setBusy(false);
    input.focus();
  }
});

async function loadConfig() {
  try {
    const response = await fetch("/api/config");
    const data = await response.json();
    if (data.notionConfigured) {
      status.textContent = "Notion接続準備OK";
      status.classList.add("ready");
    } else {
      status.textContent = ".env設定待ち";
      status.classList.remove("ready");
    }
    passwordRequired = data.passwordRequired;
    passwordForm.classList.toggle("hidden", !passwordRequired);
    if (passwordRequired && appPassword) passwordInput.value = appPassword;
  } catch {
    status.textContent = "設定確認不可";
  }
}

function requestHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (passwordRequired && appPassword) {
    headers["X-App-Password"] = appPassword;
  }
  return headers;
}

function renderDefinition(definition) {
  result.classList.remove("hidden");
  resultTerm.textContent = definition.term;
  resultMeaning.textContent = definition.meaning;
  resultCategory.textContent = definition.category;

  if (definition.source) {
    resultSource.href = definition.source;
    resultSource.textContent = definition.source;
    resultSource.classList.remove("hidden");
  } else {
    resultSource.removeAttribute("href");
    resultSource.textContent = "";
    resultSource.classList.add("hidden");
  }
}

function setBusy(isBusy) {
  form.querySelector("button").disabled = isBusy;
  input.disabled = isBusy;
}

function setMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}
