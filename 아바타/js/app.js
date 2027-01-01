const PREVIEW_SCALE = 12;
const THUMB_SCALE = 4;

const selection = {};
CATEGORIES.forEach((c) => {
  selection[c.id] = c.items[0].id;
});
{
  const u = CATEGORIES.find((c) => c.id === "uniform");
  const teamUniforms = u.items.filter((i) => i.id.startsWith("uniform-"));
  const pick = teamUniforms[Math.floor(Math.random() * teamUniforms.length)].id;
  selection.uniform = pick;
  const cap = "cap-" + pick.replace("uniform-", "");
  if (CATEGORIES.find((c) => c.id === "hair").items.some((i) => i.id === cap)) selection.hair = cap;
}

// 홈 '이번주 미니게임'은 여기서 저장한 작은 그림(qrun-avatar-png)으로 타자를 그려요.
const SAVE_KEY = "qrun-avatar";
const PNG_KEY = "qrun-avatar-png";
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
  CATEGORIES.forEach((c) => {
    if (c.items.some((i) => i.id === saved[c.id])) selection[c.id] = saved[c.id];
  });
} catch (e) {}
function saveAvatar() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(selection));
    const small = document.createElement("canvas");
    drawAvatar(small, selection, 1);
    localStorage.setItem(PNG_KEY, small.toDataURL("image/png"));
  } catch (e) {}
}

let currentTab = CATEGORIES[0].id;

const avatarCanvas = document.getElementById("avatar-canvas");
const tabsEl = document.getElementById("tabs");
const optionsEl = document.getElementById("options");
const summaryEl = document.getElementById("summary");

function renderPreview() {
  drawAvatar(avatarCanvas, selection, PREVIEW_SCALE);
  if (renderPreview.ready) saveAvatar();

  summaryEl.textContent = CATEGORIES
    .map((c) => findPart(c.id, selection[c.id]).name)
    .join(" · ");
}

function renderTabs() {
  tabsEl.innerHTML = "";
  CATEGORIES.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = c.label + ' <span class="count">(' + c.items.length + ")</span>";
    if (c.id === currentTab) btn.classList.add("active");
    btn.addEventListener("click", () => {
      currentTab = c.id;
      renderTabs();
      renderOptions();
    });
    tabsEl.appendChild(btn);
  });
}

function renderOptions() {
  optionsEl.innerHTML = "";
  const category = CATEGORIES.find((c) => c.id === currentTab);

  category.items.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    if (selection[category.id] === item.id) btn.classList.add("selected");

    const thumb = document.createElement("canvas");
    drawAvatar(thumb, { ...selection, [category.id]: item.id }, THUMB_SCALE);

    const label = document.createElement("span");
    label.textContent = item.name;

    btn.appendChild(thumb);
    btn.appendChild(label);
    btn.addEventListener("click", () => {
      selection[category.id] = item.id;
      renderPreview();
      renderOptions();
    });
    optionsEl.appendChild(btn);
  });
}

document.getElementById("random-btn").addEventListener("click", () => {
  CATEGORIES.forEach((c) => {
    const randomItem = c.items[Math.floor(Math.random() * c.items.length)];
    selection[c.id] = randomItem.id;
  });
  renderPreview();
  renderOptions();
});

// 아이폰 사파리는 누른 순간에 바로 clipboard.write를 불러야 해서, 그림(blob)은 Promise로 넘겨요.
const copyBtn = document.getElementById("copy-btn");
function avatarBlob() {
  const c = document.createElement("canvas");
  c.width = avatarCanvas.width;
  c.height = avatarCanvas.height;
  c.getContext("2d").drawImage(avatarCanvas, 0, 0);
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("그림 만들기 실패"))), "image/png"));
}
function copyFeedback(text) {
  copyBtn.textContent = text;
  clearTimeout(copyFeedback.t);
  copyFeedback.t = setTimeout(() => (copyBtn.textContent = "📋 복사"), 1800);
}
copyBtn.addEventListener("click", () => {
  if (!navigator.clipboard || !window.ClipboardItem) {
    copyFeedback("이 브라우저는 복사를 지원하지 않아요");
    return;
  }
  navigator.clipboard
    .write([new ClipboardItem({ "image/png": avatarBlob() })])
    .then(() => copyFeedback("✅ 복사됨"))
    .catch(() => copyFeedback("복사하지 못했어요"));
});

onImageLoaded = function () {
  renderPreview();
  renderOptions();
};

renderTabs();
renderOptions();
renderPreview();
renderPreview.ready = true;
