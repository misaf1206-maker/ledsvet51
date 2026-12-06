export const categories = [
  "LED-ленты",
  "Прожекторы",
  "Светильники",
  "Лампы",
  "Блоки питания",
  "Профили",
];
export const specNames = [
  "Свет",
  "Мощность",
  "Защита",
  "Напряжение",
  "Размер",
  "Материал",
];
export const maxCatalogBytes = 8000000;
export const today = () =>
  new Date(Date.now() + 10800000).toISOString().slice(0, 10);
const dateOK = (s) =>
  typeof s === "string" &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
export function validate(rows) {
  if (!Array.isArray(rows) || rows.length > 500)
    throw Error("Проверь формат каталога. Допустимо до 500 товаров.");
  const seen = new Set();
  return rows.map((p) => {
    const str = (s, n = 140) => {
      if (typeof s !== "string" || s.length > n)
        throw Error("Проверь длину и тип текстовых полей.");
      return s.trim();
    };
    const id = str(p.id, 50).toUpperCase(),
      name = str(p.name);
    if (!/^[A-ZА-ЯЁ0-9][A-ZА-ЯЁ0-9._-]*$/.test(id) || seen.has(id))
      throw Error(
        "Нужен уникальный артикул без пробелов. Допустимы буквы, цифры, точка, дефис и подчёркивание.",
      );
    seen.add(id);
    if (
      !name ||
      !categories.includes(p.category) ||
      !Number.isSafeInteger(p.price) ||
      p.price < 1 ||
      p.price > 99999999
    )
      throw Error("Проверь название, категорию и цену в целых рублях.");
    if (
      ![0, 1, null].includes(p.stock) ||
      (p.checked && !dateOK(p.checked)) ||
      (p.eta && !dateOK(p.eta))
    )
      throw Error("Проверь наличие и даты.");
    const image = str(p.image || "", 550000);
    if (
      image &&
      !/^\/[0-8]\.webp$/.test(image) &&
      !/^data:image\/webp;base64,UklGR[A-Za-z0-9+/=]+$/.test(image)
    )
      throw Error("Недопустимое изображение. Загрузи фото через панель.");
    const specs = Object.fromEntries(
      specNames
        .filter((k) => p.specs?.[k])
        .map((k) => [k, str(p.specs[k], 80)]),
    );
    return {
      id,
      name,
      category: p.category,
      sub: str(p.sub || "", 80),
      description: str(p.description || "", 1800),
      price: p.price,
      specs,
      image,
      stock: p.stock,
      checked: p.checked || "",
      eta: p.stock === 0 ? p.eta || "" : "",
    };
  });
}
export function current(p) {
  const age = (Date.parse(today()) - Date.parse(p.checked)) / 86400000;
  return age >= 0 && age < 7 ? p : { ...p, stock: null, eta: "" };
}
export const serialize = (rows) =>
  JSON.stringify(validate(rows), null, 2) + "\n";

