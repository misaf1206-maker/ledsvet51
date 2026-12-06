import { maxCatalogBytes, validate } from "./catalog.js";
export const ownerId = 362806878;
export const repo = "misaf1206-maker/ledsvet51-catalog";
export const gh = "https://github.com/" + repo;
const resource = "/repos/" + repo + "/contents/catalog.json";
const mainCatalog = resource + "?ref=main";
export async function api(path, key = "", init = {}, raw = false) {
  const r = await fetch("https://api.github.com" + path, {
    ...init,
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(init.method ? 60000 : 20000),
    headers: {
      Accept: raw
        ? "application/vnd.github.raw+json"
        : "application/vnd.github+json",
      ...(key ? { Authorization: "Bearer " + key } : {}),
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!r.ok)
    throw Error(
      {
        401: "Ключ недействителен или истёк.",
        403: "Проверь права ключа и лимит запросов GitHub.",
        404: "Проверь доступ к репозиторию каталога.",
        409: "Другой редактор уже опубликовал правки. Сохрани черновик, обнови каталог и повтори изменения.",
        422: "GitHub отклонил правки. Проверь версию каталога.",
      }[r.status] || "Ошибка GitHub " + r.status,
    );
  return r.json();
}
export async function load(key) {
  const meta = await api(mainCatalog, key);
  if (!meta.sha || meta.size > maxCatalogBytes)
    throw Error("Не удалось прочитать каталог.");
  const blob =
    meta.encoding === "base64"
      ? meta
      : await api("/repos/" + repo + "/git/blobs/" + meta.sha, key);
  const bytes = Uint8Array.from(atob(blob.content), (char) => char.charCodeAt(0));
  const rows = validate(JSON.parse(new TextDecoder().decode(bytes)));
  return { sha: meta.sha, rows };
}
export async function publish(key, sha, data) {
  const bytes = new TextEncoder().encode(data);
  if (bytes.length > maxCatalogBytes) throw Error("Каталог превышает 8 МБ.");
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const r = await api(resource, key, {
    method: "PUT",
    body: JSON.stringify({
      branch: "main",
      message: "Обновление каталога",
      sha,
      content: btoa(binary),
    }),
  });
  if (!r.content?.sha) throw Error("Проверь результат в GitHub.");
  return r.content.sha;
}
export async function storefront() {
  try {
    const r = await fetch(
      "https://raw.githubusercontent.com/" + repo + "/main/catalog.json",
      {
        cache: "no-cache",
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(5500),
      },
    );
    if (!r.ok) throw Error();
    return validate(await r.json());
  } catch {
    return validate(await api(mainCatalog, "", {}, true));
  }
}
