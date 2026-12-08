/* Общий скрипт для ВСЕХ страниц магазина.
   Подключается после data.js (там массивы PRODUCTS и CATEGORIES).

   Что здесь есть:
   1. Хранение данных в браузере (localStorage)
   2. Корзина
   3. Пользователь (кто вошёл)
   4. Всплывающее сообщение внизу экрана
   5. Карточка товара
   6. Шапка: счётчик корзины и «Добрый день, Имя»
   7. Обработчики кликов: «Купить», выпадающие меню, бургер, «Выйти»
   8. Подписка в подвале
   9. Блоки товаров на главной */


/* ===== 1. Хранение данных =====
   localStorage — «записная книжка» браузера. Хранит только строки и не очищается при перезагрузке.
   Чтобы сохранить массив или объект, превращаем его в строку (JSON.stringify),
   а при чтении — обратно (JSON.parse). */

function getData(key) {
  let text = localStorage.getItem(key);   // строка или null, если ничего не сохраняли
  if (text === null) {
    return null;
  }
  return JSON.parse(text);
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Цена красиво: 2490 → «2 490 ₽»
function formatPrice(number) {
  return number.toLocaleString("ru-RU") + " ₽";
}

// Параметр из адреса страницы: для catalog.html?cat=maski getParam("cat") вернёт "maski"
function getParam(name) {
  let params = new URLSearchParams(location.search);
  return params.get(name);
}


/* ===== 2. Корзина =====
   Корзина — массив вида [ { id: 3, qty: 2 }, { id: 6, qty: 1 } ]
   id — номер товара из data.js, qty — количество. */

function getCart() {
  let cart = getData("cart");
  if (cart === null) {
    cart = [];          // корзины ещё нет — начинаем с пустой
  }
  return cart;
}

function saveCart(cart) {
  setData("cart", cart);
  updateHeader();       // сразу обновляем счётчик в шапке
}

function addToCart(id, qty) {
  let cart = getCart();
  // ищем товар в корзине: если он уже есть — увеличиваем количество
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].qty = cart[i].qty + qty;
      saveCart(cart);
      return;
    }
  }
  // не нашли — добавляем новую строку
  cart.push({ id: id, qty: qty });
  saveCart(cart);
}

// Сколько всего штук в корзине
function getCartCount() {
  let cart = getCart();
  let count = 0;
  for (let i = 0; i < cart.length; i++) {
    count = count + cart[i].qty;
  }
  return count;
}

// Сумма корзины: цена каждого товара × количество
function getCartTotal() {
  let cart = getCart();
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    let product = getProduct(cart[i].id);
    total = total + product.price * cart[i].qty;
  }
  return total;
}


/* ===== 3. Пользователь =====
   "users" — массив всех зарегистрированных: [ { name, email, phone, password } ]
   "user"  — кто вошёл сейчас (или null, если никто).
   Сервера у нас нет, поэтому всё хранится в браузере. На настоящем сайте
   пароли хранятся на сервере и в зашифрованном виде. */

function getUsers() {
  let users = getData("users");
  if (users === null) {
    users = [];
  }
  return users;
}

function getUser() {
  return getData("user");
}


/* ===== 4. Сообщение внизу экрана ===== */

function showMessage(text) {
  let box = document.querySelector(".toast");
  if (box === null) {                         // блока ещё нет — создаём его один раз
    box = document.createElement("div");
    box.className = "toast";
    document.body.appendChild(box);
  }
  box.textContent = text;
  box.classList.add("is-visible");            // в CSS .toast.is-visible — показан
  setTimeout(function () {                    // через 2,5 секунды прячем
    box.classList.remove("is-visible");
  }, 2500);
}


/* ===== 5. Карточка товара =====
   Возвращает HTML одной карточки в виде строки. Так же, как в макете:
   статус, фото, название, цена и кнопка «Купить». */

function productCard(product) {
  let link = "product.html?id=" + product.id;
  let html = '<article class="card">';

  if (product.status === "in") {
    html += '<p class="card__status card__status--in">В наличии</p>';
  } else {
    html += '<p class="card__status card__status--soon">Скоро поступит</p>';
  }

  html += '<a class="card__img" href="' + link + '"><img src="' + product.img + '" width="324" height="243" alt="' + product.name + '"></a>';
  html += '<h3 class="card__title"><a href="' + link + '">' + product.name + '</a></h3>';
  html += '<div class="card__bottom">';
  html += '<p class="card__price">Цена <span>' + formatPrice(product.price) + '</span>';
  if (product.oldPrice) {
    html += ' <s class="card__old">' + formatPrice(product.oldPrice) + '</s>';   // старая цена, зачёркнутая
  }
  html += '</p>';

  // как в макете: у всех карточек кнопка «Купить» (товар «скоро поступит» можно заказать заранее)
  html += '<button class="card__buy" type="button" data-buy="' + product.id + '">Купить</button>';

  html += '</div></article>';
  return html;
}

// Показать список товаров в блоке
function showProducts(box, products) {
  let html = "";
  for (let i = 0; i < products.length; i++) {
    html += productCard(products[i]);
  }
  box.innerHTML = html;
}


/* ===== 6. Шапка ===== */

function updateHeader() {
  // счётчик и сумма у значка корзины
  let count = getCartCount();
  let countBox = document.querySelector("[data-cart-count]");
  countBox.textContent = count;
  // кружок с числом виден всегда, как в макете (при пустой корзине — 0)
  document.querySelector("[data-cart-sum]").textContent = formatPrice(getCartTotal());

  // меню «Вход / Регистрация» или «Добрый день, Имя»
  let user = getUser();
  let label = document.querySelector("[data-auth-label]");
  let menu = document.querySelector("[data-auth-menu]");
  if (user) {
    label.textContent = "Добрый день, " + user.name;
    menu.innerHTML = '<li><a href="account.html">Личный кабинет</a></li>' +
                     '<li><button type="button" data-logout>Выйти</button></li>';
  } else {
    label.textContent = "Вход / Регистрация";
    menu.innerHTML = '<li><a href="login.html">Вход</a></li>' +
                     '<li><a href="register.html">Регистрация</a></li>';
  }
}


/* ===== 7. Клики =====
   Один обработчик на весь документ: смотрим, по чему именно кликнули.
   closest("...") ищет элемент с нужным атрибутом/классом — сам элемент или его родителя
   (клик мог прийти по иконке внутри кнопки). */

document.addEventListener("click", function (event) {
  let target = event.target;

  // «Купить» / «Добавить в корзину»
  let buyButton = target.closest("[data-buy]");
  if (buyButton) {
    let id = Number(buyButton.dataset.buy);          // data-buy="3" → 3
    let qty = 1;
    let qtyInput = document.getElementById("qty");   // поле «Количество» есть только на странице товара
    if (qtyInput) {
      qty = Number(qtyInput.value);
      if (qty < 1) {
        qty = 1;
      }
    }
    addToCart(id, qty);
    showMessage("«" + getProduct(id).name + "» добавлен в корзину");
  }

  // «Выйти»
  if (target.closest("[data-logout]")) {
    setData("user", null);
    updateHeader();
    showMessage("Вы вышли из аккаунта");
    if (location.pathname.endsWith("account.html")) {
      location.href = "index.html";                  // из кабинета уходим на главную
    }
  }

  // Выпадающие меню (телефон и вход): клик по кнопке открывает своё меню,
  // клик в любом другом месте закрывает все открытые
  let toggle = target.closest(".dropdown__toggle");
  let dropdowns = document.querySelectorAll(".dropdown");
  for (let i = 0; i < dropdowns.length; i++) {
    if (toggle && toggle.parentElement === dropdowns[i]) {
      dropdowns[i].classList.toggle("is-open");
    } else {
      dropdowns[i].classList.remove("is-open");
    }
  }

  // Бургер на телефоне: показать / спрятать красное меню
  if (target.closest(".menu-toggle")) {
    document.querySelector(".menu").classList.toggle("is-open");
  }
});


/* ===== 8. Подписка в подвале ===== */

let subscribeForm = document.querySelector(".subscribe");
subscribeForm.addEventListener("submit", function (event) {
  event.preventDefault();                 // не перезагружать страницу
  let email = subscribeForm.elements.email.value;
  showMessage("Готово! Промокод MAFIA10 на скидку 10% отправлен на " + email);
  subscribeForm.reset();                  // очистить поле
});


/* ===== 9. Товары на главной =====
   На главной стоят пустые блоки <div data-list="hits">, "new" и "sale".
   Выбираем подходящие товары (не больше 4) и рисуем карточки. */

// В макете во всех трёх блоках одинаковый ряд: номерки «Сицилия» (в наличии)
// и маска «Чикаго» (скоро поступит), два раза подряд. Повторяем это точно.
let HOME_ROW = [1, 2, 1, 2];   // id товаров из data.js

let lists = document.querySelectorAll("[data-list]");
for (let i = 0; i < lists.length; i++) {
  let chosen = [];
  for (let j = 0; j < HOME_ROW.length; j++) {
    chosen.push(getProduct(HOME_ROW[j]));
  }
  showProducts(lists[i], chosen);
}


// Подсветить текущий пункт меню и рубрику каталога
let currentPage = location.pathname.split("/").pop() + location.search;   // например "catalog.html?cat=maski"
let menuLinks = document.querySelectorAll(".menu__list a, .catalog__list a");
for (let i = 0; i < menuLinks.length; i++) {
  if (menuLinks[i].getAttribute("href") === currentPage) {
    menuLinks[i].classList.add("is-active");
  }
}

// При загрузке любой страницы — заполнить шапку
updateHeader();
