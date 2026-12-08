/* Страница входа */

let loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let email = loginForm.elements.email.value.trim().toLowerCase();   // email без пробелов и в нижнем регистре
  let password = loginForm.elements.password.value;
  let errorBox = document.getElementById("login-error");

  if (email === "" || password === "") {
    errorBox.textContent = "Введите email и пароль";
    return;
  }

  // ищем пользователя с таким email среди зарегистрированных
  let users = getUsers();
  let found = null;
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      found = users[i];
    }
  }

  if (found === null) {
    errorBox.textContent = "Пользователь с таким email не найден";
    return;
  }
  if (found.password !== password) {
    errorBox.textContent = "Неверный пароль";
    return;
  }

  setData("user", found);              // запоминаем, кто вошёл
  location.href = "account.html";      // переходим в личный кабинет
});
