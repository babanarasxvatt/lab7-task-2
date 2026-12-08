/* Личный кабинет */

let me = getUser();

if (me === null) {
  location.href = "login.html";        // не вошёл — отправляем на страницу входа
} else {
  document.getElementById("hello").textContent = "Добрый день, " + me.name + "!";

  let phone = me.phone;
  if (phone === "") {
    phone = "—";
  }
  document.getElementById("profile").innerHTML =
    "<dt>Имя</dt><dd>" + me.name + "</dd>" +
    "<dt>Email</dt><dd>" + me.email + "</dd>" +
    "<dt>Телефон</dt><dd>" + phone + "</dd>";

  // заказы этого пользователя (сравниваем email)
  let allOrders = getData("orders");
  if (allOrders === null) {
    allOrders = [];
  }
  let html = "";
  for (let i = allOrders.length - 1; i >= 0; i--) {     // с конца — новые заказы сверху
    let order = allOrders[i];
    if (order.email !== me.email) {
      continue;
    }
    let names = "";
    for (let j = 0; j < order.items.length; j++) {
      names += getProduct(order.items[j].id).name + " × " + order.items[j].qty + "<br>";
    }
    html += '<div class="order"><p><b>Заказ №' + order.number + "</b> от " + order.date +
            " — " + formatPrice(order.total) + "</p><p>" + names + "</p></div>";
  }
  if (html === "") {
    html = '<p class="empty">Заказов пока нет. <a href="catalog.html">Выбрать реквизит</a></p>';
  }
  document.getElementById("orders").innerHTML = html;
}
