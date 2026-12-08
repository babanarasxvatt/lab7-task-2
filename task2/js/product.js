/* Страница товара: product.html?id=3 */

let product = getProduct(Number(getParam("id")));   // "3" из адреса → число 3 → товар
let productBox = document.getElementById("product");

if (product === null) {
  productBox.innerHTML = '<p class="empty">Такого товара нет. <a href="catalog.html">Вернуться в каталог</a></p>';
} else {
  let cat = getCategory(product.cat);
  let inStock = product.status === "in";

  document.title = product.name + " — Mafia Rekvizit";
  document.getElementById("breadcrumbs").innerHTML =
    '<a href="index.html">Главная</a> » <a href="catalog.html">Каталог</a> » ' +
    '<a href="catalog.html?cat=' + cat.slug + '">' + cat.name + '</a> » ' + product.name;

  // характеристики: объект { "Материал": "хлопок", ... } → строки <dt>название</dt><dd>значение</dd>
  let props = "";
  for (let key in product.props) {
    props += "<dt>" + key + "</dt><dd>" + product.props[key] + "</dd>";
  }

  let html = '<div class="product__img"><img src="' + product.img + '" width="324" height="243" alt="' + product.name + '"></div>';
  html += '<div class="product__info">';
  if (inStock) {
    html += '<p class="card__status card__status--in">В наличии</p>';
  } else {
    html += '<p class="card__status card__status--soon">Скоро поступит</p>';
  }
  html += '<h1 class="page-title">' + product.name + '</h1>';
  html += '<p class="product__price">' + formatPrice(product.price);
  if (product.oldPrice) {
    html += ' <s>' + formatPrice(product.oldPrice) + '</s>';
  }
  html += '</p>';
  html += '<p>' + product.text + '</p>';
  html += '<dl class="props">' + props + '</dl>';
  html += '<div class="product__buy">';
  if (inStock) {
    // кнопку «Добавить в корзину» обрабатывает app.js (атрибут data-buy), количество берётся из поля #qty
    html += '<label class="qty">Количество <input id="qty" type="number" min="1" max="99" value="1"></label>';
    html += '<button class="btn" type="button" data-buy="' + product.id + '">Добавить в корзину</button>';
  } else {
    html += '<button class="btn" type="button" disabled>Ожидаем поступление</button>';
  }
  html += '</div></div>';
  productBox.innerHTML = html;

  // «Вам может понравиться»: товары той же рубрики, но не этот же самый (не больше 4)
  let related = [];
  for (let i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id !== product.id && (PRODUCTS[i].cat === product.cat || PRODUCTS[i].hit)) {
      related.push(PRODUCTS[i]);
    }
  }
  showProducts(document.getElementById("related"), related.slice(0, 4));
}
