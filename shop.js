import {
  useState,
  useEffect,
  createRoot,
  createElement,
  Fragment,
} from "./vendor.js";
import {
  MapPin,
  Phone,
  Heart,
  ShoppingCart,
  Search,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  Check,
  Bell,
  Compass,
  Layers,
  MessageCircle,
  Shop,
  Grid2X2,
  Lightbulb,
} from "./vendor.js";
import { demo as fallback, brand, vk } from "./examples.js";
import { categories as cats, current, today, validate } from "./catalog.js";
import { storefront } from "./remote.js";
let demo;
const money = (n) => n.toLocaleString("ru-RU") + " ₽",
  map = "https://yandex.ru/maps/org/ledsvet51/160603546802/",
  tel = "+7 (911) 349-71-49";
const titles = {
  catalog: "Каталог товаров",
  favorites: "Избранное",
  cart: "Корзина",
  about: "О магазине",
  contacts: "Контакты",
  payment: "Получение и оплата",
  privacy: "Конфиденциальность",
  arrivals: "Поступления",
  checkout: "Оформление заказа",
  notify: "Сообщить о поступлении",
  done: "Проверка завершена",
};
const slides = [
  [
    "Свет для",
    "Севера",
    "Светодиодное освещение для дома, улицы и бизнеса в Мурманске",
    "В каталог",
    "",
  ],
  [
    "Тёплый",
    "свет дома",
    "Светильники для уютных вечеров и долгих зимних ночей",
    "Выбрать светильник",
    cats[2],
    6,
  ],
  [
    "Световые",
    "линии",
    "Ленты и гибкий неон для подсветки интерьера и витрин",
    "Выбрать ленту",
    cats[0],
    7,
  ],
];
const file = (path) => (path.startsWith("/") ? "." + path : path),
  product = (id) => "#product/" + encodeURIComponent(id);
function Logo() {
  return /* @__PURE__ */ createElement(
    "a",
    { className: "logo", href: "#" },
    /* @__PURE__ */ createElement("img", {
      src: file("/favicon.svg"),
      alt: "",
    }),
    "LEDSVET",
    /* @__PURE__ */ createElement("b", null, "51"),
  );
}
function Pic({ p }) {
  const [bad, set] = useState(false);
  return p.image && !bad
    ? /* @__PURE__ */ createElement("img", {
        className: p.image.startsWith("data:") ? "uploaded" : "",
        src: file(p.image),
        alt: p.name,
        onError: () => set(true),
      })
    : /* @__PURE__ */ createElement(Lightbulb, {
        "aria-label": "Нет фотографии",
      });
}
export default function Store({ initial }) {
  const [route, R] = useState(initial ? "product" : ""),
    [arg, A] = useState(initial),
    [slide, S] = useState(0),
    [cart, C] = useState({}),
    [fav, F] = useState([]),
    [ready, H] = useState(false),
    [query, Q] = useState(""),
    [sub, U] = useState(""),
    [spec, T] = useState(""),
    [sort, O] = useState(""),
    [notice, N] = useState(""),
    [receipt, D] = useState("");
  function reset() {
    U("");
    T("");
    O("");
  }
  useEffect(() => {
    try {
      let d = JSON.parse(localStorage.getItem("ledsvet51-cart") || "{}");
      C(
        Object.fromEntries(
          demo
            .filter(
              (p2) =>
                Number.isInteger(d.cart?.[p2.id]) &&
                d.cart[p2.id] > 0 &&
                d.cart[p2.id] <= 99 &&
                p2.stock !== 0,
            )
            .map((p2) => [p2.id, d.cart[p2.id]]),
        ),
      );
      F(demo.filter((p2) => d.fav?.includes(p2.id)).map((p2) => p2.id));
    } catch {}
    H(true);
    function read() {
      let [k, v = ""] = location.hash.slice(1).split("/");
      try {
        v = decodeURIComponent(v);
      } catch {
        v = "";
      }
      let search = k === "search";
      R(search ? "catalog" : k || (initial ? "product" : ""));
      A(search ? "" : k ? v : initial);
      Q(search ? v : "");
      reset();
      window.scrollTo(0, 0);
    }
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [initial]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("ledsvet51-cart", JSON.stringify({ cart, fav }));
      } catch {
        N("Хранилище браузера недоступно");
      }
  }, [ready, cart, fav]);
  useEffect(() => {
    const t = setTimeout(() => N(""), 2200);
    return () => clearTimeout(t);
  }, [notice]);
  const p = demo.find((x) => x.id === arg),
    title =
      route === "product"
        ? p?.name
        : route === "catalog" && cats.includes(arg)
          ? arg
          : Object.hasOwn(titles, route)
            ? titles[route]
            : void 0;
  useEffect(() => {
    document.title =
      (title ? title + " — " : "") + brand + " · Светотехника в Мурманске";
  }, [title]);
  function go(k, v = "") {
    const hash = "#" + k + (v ? "/" + encodeURIComponent(v) : "");
    if (location.hash === hash) {
      A(k === "search" ? "" : v);
      Q(k === "search" ? v : "");
      reset();
      window.scrollTo(0, 0);
    } else location.hash = hash;
  }
  const cat = (v = "") => go("catalog", v);
  function change(id, n) {
    C((old) => ({ ...old, [id]: Math.max(0, Math.min(99, n)) }));
  }
  const chosen = demo.filter((x) => cart[x.id] > 0),
    total = chosen.reduce((t, x) => t + x.price * cart[x.id], 0),
    count = chosen.reduce((t, x) => t + cart[x.id], 0);
  function like(x) {
    const on = fav.includes(x.id);
    return /* @__PURE__ */ createElement(
      "button",
      {
        className: "like " + (on ? "orange" : ""),
        "aria-label": on ? "Убрать из избранного" : "В избранное",
        "aria-pressed": on,
        onClick: () => F(on ? fav.filter((y) => y !== x.id) : [...fav, x.id]),
      },
      /* @__PURE__ */ createElement(Heart, {
        fill: on ? "currentColor" : "none",
      }),
    );
  }
  function buy(x) {
    return x.stock === 0
      ? /* @__PURE__ */ createElement(
          "button",
          { className: "cta ghost", onClick: () => go("notify", x.id) },
          /* @__PURE__ */ createElement(Bell, null),
          "Уведомить",
        )
      : cart[x.id]
        ? /* @__PURE__ */ createElement(
            "button",
            { className: "cta ghost", onClick: () => go("cart") },
            /* @__PURE__ */ createElement(Check, null),
            "В корзине",
          )
        : /* @__PURE__ */ createElement(
            "button",
            {
              className: "cta",
              onClick: () => {
                change(x.id, 1);
                N("Добавлено в корзину");
              },
            },
            /* @__PURE__ */ createElement(ShoppingCart, null),
            "В корзину",
          );
  }
  function status(x) {
    return /* @__PURE__ */ createElement(
      "small",
      null,
      x.stock === 0
        ? "Нет в наличии"
        : x.stock > 0
          ? "В наличии"
          : "Уточняйте наличие",
      x.stock === 0 &&
        /* @__PURE__ */ createElement(
          Fragment,
          null,
          /* @__PURE__ */ createElement("br", null),
          x.eta >= today()
            ? "Ожидается " + x.eta.split("-").reverse().join(".")
            : "Дата поступления уточняется",
        ),
    );
  }
  function empty(msg) {
    return /* @__PURE__ */ createElement(
      "div",
      { className: "box empty" },
      /* @__PURE__ */ createElement("p", null, msg),
      /* @__PURE__ */ createElement(
        "button",
        { className: "cta", onClick: () => cat() },
        "Открыть каталог",
      ),
    );
  }
  function cards(list) {
    return list.length
      ? /* @__PURE__ */ createElement(
          "div",
          { className: "products" },
          list.map((x, i) =>
            /* @__PURE__ */ createElement(
              "article",
              { key: x.id },
              like(x),
              !route &&
                (i === 0 || i === 2) &&
                /* @__PURE__ */ createElement(
                  "span",
                  { className: "badge" },
                  "Хит",
                ),
              /* @__PURE__ */ createElement(
                "a",
                { href: product(x.id) },
                /* @__PURE__ */ createElement(
                  "div",
                  { className: "photo" },
                  /* @__PURE__ */ createElement(Pic, { p: x }),
                ),
                /* @__PURE__ */ createElement("strong", null, x.name),
              ),
              /* @__PURE__ */ createElement(
                "small",
                null,
                Object.values(x.specs || {}).join(" · ") || x.sub,
              ),
              /* @__PURE__ */ createElement(
                "b",
                { className: "price" },
                money(x.price),
              ),
              status(x),
              buy(x),
            ),
          ),
        )
      : empty(
          route === "favorites"
            ? "Пока ничего не выбрано. Нажми на сердце рядом с товаром."
            : "Товары не найдены. Попробуй изменить запрос или фильтры.",
        );
  }
  const section = (name, link) =>
    /* @__PURE__ */ createElement(
      "div",
      { className: "section" },
      /* @__PURE__ */ createElement("h2", null, name),
      /* @__PURE__ */ createElement("button", { onClick: () => cat() }, link),
    );
  const nav = /* @__PURE__ */ createElement(
    Fragment,
    null,
    /* @__PURE__ */ createElement("a", { href: "#about" }, "О магазине"),
    /* @__PURE__ */ createElement(
      "a",
      { href: "#payment" },
      "Получение и оплата",
    ),
    /* @__PURE__ */ createElement("a", { href: "#contacts" }, "Контакты"),
  );
  const [first, second, desc, label, c, img] = slides[slide];
  const home = /* @__PURE__ */ createElement(
    Fragment,
    null,
    /* @__PURE__ */ createElement(
      "section",
      { className: "hero slide" + slide },
      slide !== 0 &&
        /* @__PURE__ */ createElement("img", {
          className: "feature",
          src: file("/" + img + ".webp"),
          alt: "",
        }),
      /* @__PURE__ */ createElement(
        "div",
        { className: "intro" },
        /* @__PURE__ */ createElement(
          "div",
          { className: "coords" },
          /* @__PURE__ */ createElement(Compass, null),
          " 68°58′ N   33°05′ E",
        ),
        /* @__PURE__ */ createElement(
          "h1",
          null,
          first,
          /* @__PURE__ */ createElement("br", null),
          /* @__PURE__ */ createElement("b", null, second),
        ),
        /* @__PURE__ */ createElement("p", null, desc),
        /* @__PURE__ */ createElement(
          "button",
          { className: "cta", onClick: () => cat(c) },
          /* @__PURE__ */ createElement(Grid2X2, null),
          label,
        ),
      ),
      /* @__PURE__ */ createElement(
        "div",
        { className: "dots" },
        slides.map((_, i) =>
          /* @__PURE__ */ createElement("button", {
            "aria-label": "Баннер " + (i + 1),
            key: i,
            className: slide === i ? "active" : "",
            onClick: () => S(i),
          }),
        ),
      ),
      /* @__PURE__ */ createElement(
        "div",
        { className: "controls" },
        /* @__PURE__ */ createElement(
          "button",
          {
            "aria-label": "Предыдущий баннер",
            onClick: () => S((slide + 2) % 3),
          },
          /* @__PURE__ */ createElement(ChevronLeft, null),
        ),
        /* @__PURE__ */ createElement(
          "button",
          {
            "aria-label": "Следующий баннер",
            onClick: () => S((slide + 1) % 3),
          },
          /* @__PURE__ */ createElement(ChevronRight, null),
        ),
      ),
    ),
    section("Категории", "Весь каталог"),
    /* @__PURE__ */ createElement(
      "div",
      { className: "cats" },
      cats.map((v, i) =>
        /* @__PURE__ */ createElement(
          "button",
          { key: v, onClick: () => cat(v) },
          /* @__PURE__ */ createElement("img", {
            src: file("/" + i + ".webp"),
            alt: "",
          }),
          v,
        ),
      ),
    ),
    section("Популярные товары", "Все товары"),
    cards(demo.slice(0, 5)),
    /* @__PURE__ */ createElement(
      "div",
      { className: "benefits" },
      [
        [Shop, "Магазин в Мурманске", "Адрес и часы работы", "contacts"],
        [
          MessageCircle,
          "Помощь с выбором",
          "Связаться с магазином",
          "contacts",
        ],
        [Bell, "Поступления", "Посмотреть ожидаемые товары", "arrivals"],
      ].map(([I, n, t, k]) =>
        /* @__PURE__ */ createElement(
          "a",
          { key: n, href: "#" + k },
          /* @__PURE__ */ createElement(I, null),
          /* @__PURE__ */ createElement(
            "div",
            null,
            n,
            /* @__PURE__ */ createElement("small", null, t),
          ),
        ),
      ),
    ),
  );
  const options = (list) =>
    [...new Set(list.filter(Boolean))].map((x) =>
      /* @__PURE__ */ createElement("option", { key: x }, x),
    );
  function catalog() {
    let base = demo.filter((x) => !arg || x.category === arg),
      items = base.filter(
        (x) =>
          (!sub || sub === x.sub) &&
          (!spec || Object.values(x.specs || {}).includes(spec)) &&
          query
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .every((q) =>
              (x.name + " " + x.id + " " + x.category)
                .toLowerCase()
                .includes(q),
            ),
      );
    if (sort) items.sort((a, b) => (a.price - b.price) * Number(sort));
    return /* @__PURE__ */ createElement(
      Fragment,
      null,
      /* @__PURE__ */ createElement(
        "div",
        { className: "filters" },
        /* @__PURE__ */ createElement(
          "select",
          {
            "aria-label": "Категория",
            value: arg,
            onChange: (e) => {
              A(e.target.value);
              U("");
              T("");
            },
          },
          /* @__PURE__ */ createElement(
            "option",
            { value: "" },
            "Все категории",
          ),
          options(cats),
        ),
        /* @__PURE__ */ createElement(
          "select",
          {
            "aria-label": "Тип товара",
            value: sub,
            onChange: (e) => U(e.target.value),
          },
          /* @__PURE__ */ createElement("option", { value: "" }, "Все типы"),
          options(base.map((x) => x.sub)),
        ),
        /* @__PURE__ */ createElement(
          "select",
          {
            "aria-label": "Характеристика",
            value: spec,
            onChange: (e) => T(e.target.value),
          },
          /* @__PURE__ */ createElement(
            "option",
            { value: "" },
            "Характеристики",
          ),
          options(base.flatMap((x) => Object.values(x.specs || {}))),
        ),
        /* @__PURE__ */ createElement(
          "select",
          {
            "aria-label": "Сортировка",
            value: sort,
            onChange: (e) => O(e.target.value),
          },
          /* @__PURE__ */ createElement(
            "option",
            { value: "" },
            "По умолчанию",
          ),
          /* @__PURE__ */ createElement(
            "option",
            { value: "1" },
            "Сначала дешевле",
          ),
          /* @__PURE__ */ createElement(
            "option",
            { value: "-1" },
            "Сначала дороже",
          ),
        ),
        /* @__PURE__ */ createElement(
          "button",
          { onClick: () => cat() },
          "Сбросить",
        ),
      ),
      /* @__PURE__ */ createElement(
        "p",
        null,
        "Найдено товаров — ",
        items.length,
      ),
      cards(items),
    );
  }
  function basket() {
    return chosen.length
      ? /* @__PURE__ */ createElement(
          "div",
          { className: "box" },
          chosen.map((x) =>
            /* @__PURE__ */ createElement(
              "div",
              { className: "line", key: x.id },
              /* @__PURE__ */ createElement(Pic, { p: x }),
              /* @__PURE__ */ createElement(
                "a",
                { href: product(x.id) },
                x.name,
                /* @__PURE__ */ createElement(
                  "small",
                  null,
                  money(x.price),
                  " за шт.",
                ),
              ),
              /* @__PURE__ */ createElement(
                "div",
                { className: "step" },
                /* @__PURE__ */ createElement(
                  "button",
                  {
                    "aria-label": "Уменьшить",
                    disabled: cart[x.id] === 1,
                    onClick: () => change(x.id, cart[x.id] - 1),
                  },
                  /* @__PURE__ */ createElement(Minus, null),
                ),
                cart[x.id],
                /* @__PURE__ */ createElement(
                  "button",
                  {
                    "aria-label": "Увеличить",
                    disabled: cart[x.id] >= 99,
                    onClick: () => change(x.id, cart[x.id] + 1),
                  },
                  /* @__PURE__ */ createElement(Plus, null),
                ),
              ),
              /* @__PURE__ */ createElement(
                "strong",
                null,
                money(x.price * cart[x.id]),
              ),
              /* @__PURE__ */ createElement(
                "button",
                { "aria-label": "Удалить", onClick: () => change(x.id, 0) },
                /* @__PURE__ */ createElement(Trash2, null),
              ),
            ),
          ),
          /* @__PURE__ */ createElement("h3", null, "Итого ", money(total)),
          /* @__PURE__ */ createElement(
            "button",
            { className: "cta", onClick: () => go("checkout") },
            "Оформить заказ",
          ),
        )
      : empty("Корзина пуста");
  }
  function form(order) {
    if (order ? !chosen.length : !p) return empty("Выбери товар в каталоге");
    return /* @__PURE__ */ createElement(
      "form",
      {
        key: route,
        autoComplete: "off",
        className: "box entry",
        onSubmit: (e) => {
          e.preventDefault();
          D(
            order
              ? "Тестовый заказ на " +
                  money(total) +
                  " оформлен. Оплата не проводилась."
              : "Проверен запрос на уведомление о поступлении " + p.id + ".",
          );
          R("done");
          if (order) C({});
          go("done");
        },
      },
      /* @__PURE__ */ createElement(
        "b",
        null,
        order ? count + " шт. · " + money(total) : p.name,
      ),
      /* @__PURE__ */ createElement(
        "small",
        null,
        "Тестовая форма. Используй вымышленные данные. Магазин ничего не получит.",
      ),
      order &&
        /* @__PURE__ */ createElement(
          "label",
          null,
          "Имя",
          /* @__PURE__ */ createElement("input", {
            required: true,
            maxLength: 80,
            pattern: ".*\\S.*",
            placeholder: "Тест",
          }),
        ),
      /* @__PURE__ */ createElement(
        "label",
        null,
        order ? "Телефон" : "Телефон или электронная почта",
        /* @__PURE__ */ createElement("input", {
          required: true,
          type: order ? "tel" : "text",
          maxLength: 120,
          placeholder: order ? "+7 000 000-00-00" : "test@example.com",
          onInput: (e) => {
            let s = e.target.value.trim();
            e.target.setCustomValidity(
              /^(?:\+7|8|7)?\d{10}$/.test(s.replace(/[ ()-]/g, "")) ||
                (!order && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s))
                ? ""
                : "Проверь формат контакта",
            );
          },
        }),
      ),
      order &&
        /* @__PURE__ */ createElement(
          Fragment,
          null,
          /* @__PURE__ */ createElement(
            "label",
            null,
            "Способ связи",
            /* @__PURE__ */ createElement(
              "select",
              null,
              /* @__PURE__ */ createElement("option", null, "Звонок"),
              /* @__PURE__ */ createElement("option", null, "СМС"),
            ),
          ),
          /* @__PURE__ */ createElement(
            "label",
            null,
            "Комментарий",
            /* @__PURE__ */ createElement("textarea", { maxLength: 500 }),
          ),
        ),
      /* @__PURE__ */ createElement(
        "label",
        { className: "check" },
        /* @__PURE__ */ createElement("input", {
          type: "checkbox",
          required: true,
        }),
        "Согласен на проверку данных в браузере",
      ),
      /* @__PURE__ */ createElement(
        "a",
        { target: "_blank", href: "#privacy" },
        "Как обрабатываются данные",
      ),
      /* @__PURE__ */ createElement(
        "button",
        { className: "cta" },
        order ? "Оформить тестовый заказ" : "Проверить запрос",
      ),
    );
  }
  function body() {
    switch (route) {
      case "catalog":
        return catalog();
      case "arrivals":
        return cards(demo.filter((x) => x.stock === 0));
      case "favorites":
        return cards(demo.filter((x) => fav.includes(x.id)));
      case "cart":
        return basket();
      case "product":
        return p
          ? /* @__PURE__ */ createElement(
              "div",
              { className: "box detail" },
              /* @__PURE__ */ createElement(
                "div",
                { className: "big" },
                /* @__PURE__ */ createElement(Pic, { p }),
              ),
              /* @__PURE__ */ createElement(
                "div",
                null,
                /* @__PURE__ */ createElement(
                  "button",
                  { className: "orange", onClick: () => cat(p.category) },
                  p.category,
                ),
                /* @__PURE__ */ createElement("p", null, "Артикул ", p.id),
                /* @__PURE__ */ createElement(
                  "p",
                  null,
                  p.description || "Описание уточняется.",
                ),
                Object.entries(p.specs || {}).map(([n, v]) =>
                  /* @__PURE__ */ createElement(
                    "div",
                    { className: "spec", key: n },
                    n,
                    /* @__PURE__ */ createElement("b", null, v),
                  ),
                ),
                /* @__PURE__ */ createElement("h3", null, money(p.price)),
                status(p),
                /* @__PURE__ */ createElement(
                  "div",
                  { className: "actions" },
                  buy(p),
                  like(p),
                ),
              ),
            )
          : empty("Товар не найден");
      case "checkout":
        return form(true);
      case "notify":
        return form(false);
      case "done":
        return empty(
          receipt
            ? receipt + " Данные не отправлены в магазин."
            : "Нет активной заявки.",
        );
      case "contacts":
        return /* @__PURE__ */ createElement(
          "div",
          { className: "box info" },
          /* @__PURE__ */ createElement(
            "h3",
            null,
            "Мурманск, ул. Домостроительная, 3",
          ),
          /* @__PURE__ */ createElement("a", { href: "tel:+79113497149" }, tel),
          /* @__PURE__ */ createElement(
            "p",
            null,
            "Ежедневно с 10:00 до 19:00",
          ),
          /* @__PURE__ */ createElement(
            "p",
            null,
            "Дополнительный телефон ",
            /* @__PURE__ */ createElement(
              "a",
              { href: "tel:+78152790151" },
              "+7 (8152) 79-01-51",
            ),
          ),
          /* @__PURE__ */ createElement(
            "div",
            { className: "filters" },
            /* @__PURE__ */ createElement(
              "a",
              { className: "cta", href: map, target: "_blank" },
              "Яндекс Карты",
            ),
            /* @__PURE__ */ createElement(
              "a",
              { className: "cta ghost", href: vk, target: "_blank" },
              "ВКонтакте",
            ),
          ),
        );
      case "about":
        return /* @__PURE__ */ createElement(
          "div",
          { className: "box info" },
          "LedSvet51 — магазин светотехники в Мурманске. Здесь можно подобрать лампы и светильники для дома, прожекторы для улицы и комплектующие для светодиодной подсветки.",
          /* @__PURE__ */ createElement(
            "p",
            null,
            "На тестовой витрине показаны примеры товаров. Уточнить ассортимент и цены можно в магазине.",
          ),
          /* @__PURE__ */ createElement(
            "a",
            { href: "#contacts" },
            "Адрес и телефоны",
          ),
        );
      case "payment":
        return /* @__PURE__ */ createElement(
          "div",
          { className: "box info" },
          "Тестовый заказ не резервирует товар. Онлайн-оплата отключена. Наличие, способы оплаты и получения уточняй у сотрудников.",
          /* @__PURE__ */ createElement("p", null),
          /* @__PURE__ */ createElement(
            "a",
            { href: "#contacts" },
            "Связаться с магазином",
          ),
        );
      case "privacy":
        return /* @__PURE__ */ createElement(
          "div",
          { className: "box info" },
          "Тестовые формы проверяют введённые значения в браузере. Сайт не сохраняет и не отправляет имя, телефон, почту и комментарий. Корзина и избранное сохраняются на устройстве. Удалить их можно в настройках данных сайта в браузере. При переходе на внешние сайты действуют их правила.",
        );
      default:
        return empty("Страница не найдена");
    }
  }
  return /* @__PURE__ */ createElement(
    Fragment,
    null,
    /* @__PURE__ */ createElement(
      "header",
      null,
      /* @__PURE__ */ createElement(
        "div",
        { className: "strip" },
        /* @__PURE__ */ createElement(
          "div",
          { className: "wrap" },
          /* @__PURE__ */ createElement(
            "a",
            { href: "#contacts" },
            /* @__PURE__ */ createElement(MapPin, null),
            "Мурманск",
            /* @__PURE__ */ createElement(
              "span",
              null,
              ", ул. Домостроительная, 3",
            ),
          ),
          /* @__PURE__ */ createElement("nav", null, nav),
          /* @__PURE__ */ createElement(
            "a",
            { href: "tel:+79113497149" },
            /* @__PURE__ */ createElement(Phone, null),
            tel,
          ),
        ),
      ),
      /* @__PURE__ */ createElement(
        "div",
        { className: "wrap toolbar" },
        /* @__PURE__ */ createElement(Logo, null),
        /* @__PURE__ */ createElement(
          "button",
          { className: "cta catalogbtn", onClick: () => cat() },
          /* @__PURE__ */ createElement(Menu, null),
          "Каталог",
        ),
        /* @__PURE__ */ createElement(
          "form",
          {
            className: "search",
            onSubmit: (e) => {
              e.preventDefault();
              go("search", query.trim());
            },
          },
          /* @__PURE__ */ createElement("input", {
            "aria-label": "Поиск",
            type: "search",
            placeholder: "Поиск по названию или артикулу",
            value: query,
            onChange: (e) => Q(e.target.value),
          }),
          /* @__PURE__ */ createElement(
            "button",
            { "aria-label": "Найти" },
            /* @__PURE__ */ createElement(Search, null),
          ),
        ),
        /* @__PURE__ */ createElement(
          "a",
          { className: "tool", href: "#favorites", "aria-label": "Избранное" },
          /* @__PURE__ */ createElement(Heart, null),
          fav.length > 0 &&
            /* @__PURE__ */ createElement("i", null, fav.length),
          /* @__PURE__ */ createElement("span", null, "Избранное"),
        ),
        /* @__PURE__ */ createElement(
          "a",
          { className: "tool", href: "#cart", "aria-label": "Корзина" },
          /* @__PURE__ */ createElement(ShoppingCart, null),
          /* @__PURE__ */ createElement("i", null, count),
          /* @__PURE__ */ createElement("span", null, "Корзина"),
        ),
      ),
    ),
    /* @__PURE__ */ createElement(
      "main",
      null,
      !route
        ? home
        : /* @__PURE__ */ createElement(
            Fragment,
            null,
            /* @__PURE__ */ createElement(
              "div",
              { className: "crumb" },
              /* @__PURE__ */ createElement("a", { href: "#" }, "Главная"),
              " / ",
              /* @__PURE__ */ createElement(
                "a",
                { href: "#catalog" },
                "Каталог",
              ),
              " · Тестовый режим",
            ),
            /* @__PURE__ */ createElement(
              "h2",
              { className: "pageTitle" },
              typeof title === "string" ? title : "Страница не найдена",
            ),
            body(),
          ),
    ),
    /* @__PURE__ */ createElement(
      "footer",
      null,
      /* @__PURE__ */ createElement(
        "div",
        { className: "wrap" },
        /* @__PURE__ */ createElement(Logo, null),
        /* @__PURE__ */ createElement(
          "nav",
          null,
          nav,
          /* @__PURE__ */ createElement(
            "a",
            { href: "#arrivals" },
            "Поступления",
          ),
          /* @__PURE__ */ createElement(
            "a",
            { href: vk, target: "_blank" },
            "ВКонтакте",
          ),
        ),
      ),
      /* @__PURE__ */ createElement(
        "div",
        { className: "wrap foot" },
        /* @__PURE__ */ createElement(
          "span",
          null,
          "Тестовая витрина · Товары и цены приведены для примера",
        ),
        /* @__PURE__ */ createElement(
          "a",
          { href: "admin.html" },
          "Управление магазином",
        ),
        /* @__PURE__ */ createElement(
          "a",
          { href: "#privacy" },
          "Конфиденциальность",
        ),
      ),
    ),
    notice &&
      /* @__PURE__ */ createElement(
        "div",
        { className: "toast", role: "status" },
        notice,
      ),
  );
}
async function start() {
  const label = document.querySelector("#status");
  try {
    const catalog = await storefront();
    demo = catalog.map(current);
    try {
      localStorage.setItem("ls51-cached", JSON.stringify(catalog));
    } catch {}
    label.hidden = true;
  } catch {
    let cached;
    try {
      cached = validate(JSON.parse(localStorage.getItem("ls51-cached")));
    } catch {}
    demo = (cached || fallback).map((x) => ({ ...x, stock: null, eta: "" }));
    label.textContent =
      "Не удалось обновить каталог. " +
      (cached ? "Показана сохранённая копия." : "Показаны примеры товаров.") +
      " Уточни цены и наличие.";
  }
  createRoot(document.querySelector("#app")).render(
    /* @__PURE__ */ createElement(Store, { initial: "" }),
  );
}
start();
