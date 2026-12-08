/* Страница контактов: форма «Заказать звонок» */

let callbackForm = document.getElementById("callback-form");

callbackForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let name = callbackForm.elements.name.value.trim();
  let phone = callbackForm.elements.phone.value.trim();
  let errorBox = document.getElementById("callback-error");

  if (name === "" || phone === "") {
    errorBox.textContent = "Заполните имя и телефон";
    return;
  }
  if (phone.length < 7) {
    errorBox.textContent = "Проверьте номер телефона";
    return;
  }

  errorBox.textContent = "";
  showMessage("Спасибо, " + name + "! Перезвоним в течение 15 минут.");
  callbackForm.reset();
});
