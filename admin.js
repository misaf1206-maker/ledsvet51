import {
  categories,
  specNames,
  validate,
  serialize,
  today,
  current,
  maxCatalogBytes,
} from "./catalog.js";
import { ownerId, api, load, publish } from "./remote.js";
const el = (id) => document.getElementById(id),
  val = (id) => el(id).value.trim();
let key = "",
  rows = [],
  sha = "",
  at = -1,
  image = "",
  dirty = false,
  pending = false,
  busy = false;
function message(s, bad = false) {
  el("message").textContent = s;
  el("message").classList.toggle("error", bad);
}
async function run(fn) {
  if (busy) return;
  busy = true;
  el("desk").inert = el("login").inert = true;
  try {
    await fn();
  } catch (e) {
    message(
      e instanceof TypeError || e.name === "TimeoutError"
        ? "Не удалось связаться с GitHub или прочитать данные. Проверь соединение и результат в истории перед повтором."
        : e.message,
      true,
    );
  } finally {
    busy = false;
    el("desk").inert = el("login").inert = false;
  }
}
for (const c of categories) el("category").add(new Option(c, c));
for (const k of specNames) {
  const l = document.createElement("label"),
    i = document.createElement("input");
  l.textContent = k;
  i.id = k;
  i.maxLength = 80;
  l.append(i);
  el("fields").append(l);
}
function renderProductList() {
  el("rows").replaceChildren();
  const query = val("find").toLowerCase();
  rows.forEach((product, index) => {
    const searchText = (product.id + " " + product.name).toLowerCase();
    if (!searchText.includes(query)) return;

    const button = document.createElement("button");
    const details = document.createElement("small");
    button.textContent = product.name;
    details.textContent = product.id + " · " + product.price + " ₽";
    button.append(details);
    button.classList.toggle("selected", at === index);
    button.onclick = () => pick(index);
    el("rows").append(button);
  });
}
function photo(src) {
  image = src;
  el("preview").src = src.startsWith("/") ? "." + src : src || "favicon.svg";
}
function date() {
  el("eta").disabled = val("stock") !== "0";
  el("eta").min = today();
}
function pick(i, scroll = true) {
  if (dirty && !confirm("Отменить несохранённые изменения этой карточки?"))
    return;
  at = i;
  dirty = false;
  el("edit").reset();
  const p = rows[i] ? current(rows[i]) : { category: categories[0] };
  for (const k of ["name", "price", "category", "sub", "description", "stock"])
    el(k).value = p[k] ?? "";
  el("sku").value = p.id || "";
  el("sku").readOnly = i >= 0;
  for (const k of specNames) el(k).value = p.specs?.[k] || "";
  el("eta").value = p.eta >= today() ? p.eta : "";
  date();
  photo(p.image || "");
  el("remove").hidden = i < 0;
  el("heading").textContent = i < 0 ? "Новый товар" : "Карточка товара";
  renderProductList();
  if (scroll) el("edit").scrollIntoView({ block: "center" });
}
async function enter(owner) {
  const token = owner ? val("key") : "";
  el("key").value = "";
  if (owner && !/^github_pat_[A-Za-z0-9_]+$/.test(token))
    throw Error(
      "Нужен персональный ключ fine-grained, начинающийся на github_pat_.",
    );
  message("Загружаю каталог…");
  if (owner && (await api("/user", token)).id !== ownerId)
    throw Error(
      "Этот аккаунт не является владельцем. Воспользуйся редактором сотрудника.",
    );
  ({ rows, sha } = await load(token));
  key = token;
  el("who").textContent = owner
    ? "Владелец · misaf1206-maker"
    : "Редактор каталога";
  el("owner").hidden = !owner;
  el("handoff").hidden = owner;
  el("login").hidden = true;
  el("desk").hidden = false;
  el("publish").textContent = owner ? "Опубликовать" : "Подготовить публикацию";
  pick(rows.length ? 0 : -1, false);
  message("");
}
el("enter").onclick = () => run(() => enter(true));
el("key").onkeydown = (e) => {
  if (e.key === "Enter") el("enter").click();
};
el("staff").onclick = () => run(() => enter(false));
el("find").oninput = renderProductList;
el("add").onclick = () => pick(-1);
el("stock").onchange = date;
el("edit").oninput = () => {
  dirty = true;
};
el("clear").onclick = () => {
  el("photo").value = "";
  photo("");
  dirty = true;
};
el("photo").onchange = () =>
  run(async () => {
    const f = el("photo").files[0];
    if (!f) return;
    el("photo").value = "";
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
      f.size > 12000000
    )
      throw Error("Загрузи JPG, PNG или WebP до 12 МБ.");
    const img = await createImageBitmap(f);
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 900 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close();
    let src = canvas.toDataURL("image/webp", 0.84);
    if (src.length > 550000) src = canvas.toDataURL("image/webp", 0.62);
    if (!src.startsWith("data:image/webp;") || src.length > 550000)
      throw Error("Уменьши изображение или открой панель в Chrome.");
    photo(src);
    dirty = true;
    message("Фото готово. Сохрани карточку.");
  });
function saveDraft(next, selectedIndex) {
  const clean = validate(next);
  if (new Blob([serialize(clean)]).size > maxCatalogBytes)
    throw Error("Каталог превышает 8 МБ. Уменьши фотографии.");
  rows = clean;
  pending = true;
  dirty = false;
  el("find").value = "";
  pick(selectedIndex, false);
  message("Черновик изменён. Для сохранения на сайте опубликуй изменения.");
}
el("edit").onsubmit = (e) => {
  e.preventDefault();
  run(() => {
    const stock = val("stock");
    const product = {
      id: val("sku"),
      name: val("name"),
      price: Number(val("price")),
      category: val("category"),
      sub: val("sub"),
      stock: stock === "" ? null : Number(stock),
      eta: val("eta"),
      checked: today(),
      description: val("description"),
      specs: Object.fromEntries(specNames.map((k) => [k, val(k)])),
      image,
    };
    const next = rows.slice();
    if (at < 0) next.unshift(product);
    else next[at] = product;
    saveDraft(next, Math.max(at, 0));
  });
};
el("remove").onclick = () => {
  if (
    at >= 0 &&
    confirm("Убрать " + rows[at].name + " из каталога после публикации?")
  )
    saveDraft(
      rows.filter((_, i) => i !== at),
      rows.length > 1 ? 0 : -1,
    );
};
function download() {
  const url = URL.createObjectURL(
      new Blob([serialize(rows)], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "catalog.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
el("download").onclick = () =>
  dirty ? message("Сначала сохрани карточку.", true) : download();
async function prepareStaffPublish() {
  if ((await load("")).sha !== sha)
    throw Error(
      "Каталог уже изменился. Скачай копию своих правок, обнови страницу и перенеси изменения вручную.",
    );
  download();
  el("handoff").scrollIntoView({ block: "center" });
  message("Файл подготовлен. Заверши публикацию на GitHub по инструкции ниже.");
}

async function publishDraft() {
  if (dirty) throw Error("Сначала сохрани карточку в черновик.");
  if (!pending) throw Error("Пока нет изменений.");
  if (!key) return prepareStaffPublish();

  if (
    !confirm(
      "Опубликовать каталог для всех посетителей? Товаров: " + rows.length,
    )
  )
    return;
  message("Публикую…");
  sha = await publish(key, sha, serialize(rows));
  pending = false;
  message("Сохранено в GitHub. Обнови витрину через несколько минут.");
}
el("publish").onclick = () => run(publishDraft);
el("exit").onclick = () => {
  if (
    (dirty || pending) &&
    !confirm("Закрыть редактор и удалить локальный черновик?")
  )
    return;
  dirty = pending = false;
  key = "";
  location.reload();
};
addEventListener("beforeunload", (e) => {
  if (dirty || pending) {
    e.preventDefault();
    e.returnValue = true;
  }
});
addEventListener("pagehide", () => {
  key = "";
  el("key").value = "";
});
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
