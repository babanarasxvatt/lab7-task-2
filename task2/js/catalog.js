/* Страница каталога. Что показывать, берём из адреса:
   catalog.html?cat=maski — товары рубрики «Маски»
   catalog.html?sale=1    — товары со скидкой
   catalog.html?q=маска   — поиск
   catalog.html           — все товары */

let category = getCategory(getParam("cat"));   // объект рубрики или null
let onlySale = getParam("sale") === "1";
let query = getParam("q");                     // текст поиска или null

// 1. Отбираем подходящие товары
let found = [];
for (let i = 0; i < PRODUCTS.length; i++) {
  let p = PRODUCTS[i];
  if (category && p.cat !== category.slug) {
    continue;                                  // не та рубрика — пропускаем
  }
  if (onlySale && !p.sale) {
    continue;                                  // нет скидки — пропускаем
  }
  if (query && p.name.toLowerCase().indexOf(query.toLowerCase()) === -1) {
    continue;                                  // в названии нет искомого слова — пропускаем
  }
  found.push(p);
}

// 2. Заголовок страницы и «хлебные крошки»
let title = "Все товары";
if (category) {
  title = category.name;
} else if (onlySale) {
  title = "Скидки и акции";
} else if (query) {
  title = "Поиск: «" + query + "»";
  document.getElementById("search").value = query;   // запрос остаётся в строке поиска
}
document.getElementById("page-title").textContent = title;
document.getElementById("breadcrumbs").innerHTML = '<a href="index.html">Главная</a> » <a href="catalog.html">Каталог</a> » ' + title;
document.title = title + " — Mafia Rekvizit";

// 3. Сортировка и вывод
let sortSelect = document.getElementById("sort");

function showCatalog() {
  let list = found.slice();                    // копия массива, чтобы не портить исходный порядок
  let how = sortSelect.value;

  // sort сравнивает два товара: отрицательное число — a раньше b, положительное — b раньше a
  if (how === "cheap") {
    list.sort(function (a, b) { return a.price - b.price; });
  } else if (how === "expensive") {
    list.sort(function (a, b) { return b.price - a.price; });
  } else if (how === "name") {
    list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  document.getElementById("count").textContent = "Найдено товаров: " + list.length;
  let box = document.getElementById("list");
  if (list.length === 0) {
    box.innerHTML = '<p class="empty">Ничего не нашлось. <a href="catalog.html">Посмотреть весь каталог</a></p>';
  } else {
    showProducts(box, list);
  }
}

sortSelect.addEventListener("change", showCatalog);   // выбрали другую сортировку — перерисовать
showCatalog();
