/* Страница корзины и оформление заказа */

let cartBox = document.getElementById("cart");
let checkout = document.getElementById("checkout");      // блок с формой заказа
let orderForm = document.getElementById("order-form");

// Нарисовать корзину таблицей
function showCart() {
  let cart = getCart();

  if (cart.length === 0) {
    cartBox.innerHTML = '<p class="empty">В корзине пока пусто. <a href="catalog.html">Перейти в каталог</a></p>';
    checkout.hidden = true;                               // форму заказа прячем
    return;
  }

  let rows = "";
  for (let i = 0; i < cart.length; i++) {
    let p = getProduct(cart[i].id);
    let qty = cart[i].qty;
    rows += "<tr>" +
      '<td><a class="cart-table__img" href="product.html?id=' + p.id + '"><img src="' + p.img + '" width="80" height="60" alt=""></a></td>' +
      '<td><a href="product.html?id=' + p.id + '">' + p.name + "</a></td>" +
      "<td>" + formatPrice(p.price) + "</td>" +
      '<td><div class="stepper">' +
        '<button type="button" data-minus="' + p.id + '">−</button>' +
        "<span>" + qty + "</span>" +
        '<button type="button" data-plus="' + p.id + '">+</button>' +
      "</div></td>" +
      "<td><b>" + formatPrice(p.price * qty) + "</b></td>" +
      '<td><button class="link-btn" type="button" data-remove="' + p.id + '">Удалить</button></td>' +
      "</tr>";
  }

  cartBox.innerHTML =
    '<div class="table-wrap"><table class="cart-table">' +
    "<thead><tr><th></th><th>Товар</th><th>Цена</th><th>Количество</th><th>Сумма</th><th></th></tr></thead>" +
    "<tbody>" + rows + "</tbody></table></div>" +
    '<div class="cart-total"><button class="link-btn" type="button" data-clear>Очистить корзину</button>' +
    "<p>Итого: <b>" + formatPrice(getCartTotal()) + "</b></p></div>";
  checkout.hidden = false;
}

// Изменить количество товара на step (+1 или −1). Если стало 0 — убрать из корзины.
function changeQty(id, step) {
  let cart = getCart();
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].qty = cart[i].qty + step;
      if (cart[i].qty === 0) {
        cart.splice(i, 1);           // splice(i, 1) — удалить 1 элемент с позиции i
      }
      break;
    }
  }
  saveCart(cart);
}

function removeFromCart(id) {
  let cart = getCart();
  let newCart = [];
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id !== id) {
      newCart.push(cart[i]);         // оставляем всё, кроме удаляемого
    }
  }
  saveCart(newCart);
}

// Клики по кнопкам в таблице: «+», «−», «Удалить», «Очистить корзину»
cartBox.addEventListener("click", function (event) {
  let b = event.target;
  if (b.dataset.plus) {
    changeQty(Number(b.dataset.plus), 1);
  } else if (b.dataset.minus) {
    changeQty(Number(b.dataset.minus), -1);
  } else if (b.dataset.remove) {
    removeFromCart(Number(b.dataset.remove));
  } else if (b.hasAttribute("data-clear")) {
    saveCart([]);
  }
  showCart();                        // перерисовать таблицу
});

// Если пользователь вошёл — заполняем форму его данными
let user = getUser();
if (user) {
  orderForm.elements.name.value = user.name;
  orderForm.elements.email.value = user.email;
  orderForm.elements.phone.value = user.phone;
}

// Оформление заказа
orderForm.addEventListener("submit", function (event) {
  event.preventDefault();            // не отправлять форму на сервер (его нет)

  let name = orderForm.elements.name.value.trim();     // trim() убирает пробелы по краям
  let phone = orderForm.elements.phone.value.trim();
  let email = orderForm.elements.email.value.trim();
  let delivery = orderForm.elements.delivery.value;    // выбранная радиокнопка
  let address = orderForm.elements.address.value.trim();
  let errorBox = document.getElementById("order-error");

  // проверки по очереди: первая найденная ошибка показывается и дальше не идём
  if (name === "" || phone === "" || email === "") {
    errorBox.textContent = "Заполните имя, телефон и email";
    return;
  }
  if (phone.length < 7) {
    errorBox.textContent = "Проверьте номер телефона";
    return;
  }
  if (email.indexOf("@") === -1) {
    errorBox.textContent = "Проверьте email";
    return;
  }
  if (delivery !== "Самовывоз" && address === "") {
    errorBox.textContent = "Укажите адрес доставки";
    return;
  }
  errorBox.textContent = "";

  // сохраняем заказ в список заказов
  let order = {
    number: Math.floor(Math.random() * 900000) + 100000,   // случайный номер из 6 цифр
    date: new Date().toLocaleDateString("ru-RU"),          // сегодняшняя дата, например 25.11.2026
    items: getCart(),
    total: getCartTotal(),
    email: email
  };
  let orders = getData("orders");
  if (orders === null) {
    orders = [];
  }
  orders.push(order);
  setData("orders", orders);

  saveCart([]);                      // корзину очищаем
  checkout.hidden = true;
  cartBox.innerHTML =
    '<div class="success"><h2>Спасибо! Заказ №' + order.number + " оформлен</h2>" +
    "<p>Сумма: <b>" + formatPrice(order.total) + "</b>. Мы позвоним, чтобы подтвердить заказ.</p>" +
    '<p><a class="btn" href="catalog.html">Продолжить покупки</a></p></div>';
});

showCart();
