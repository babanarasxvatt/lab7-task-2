/* Страница регистрации */

let registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let f = registerForm.elements;       // все поля формы по их name
  let name = f.name.value.trim();
  let email = f.email.value.trim().toLowerCase();
  let phone = f.phone.value.trim();
  let password = f.password.value;
  let password2 = f.password2.value;
  let errorBox = document.getElementById("register-error");

  // проверки по очереди
  if (name === "" || email === "" || password === "") {
    errorBox.textContent = "Заполните имя, email и пароль";
    return;
  }
  if (email.indexOf("@") === -1) {
    errorBox.textContent = "Проверьте email";
    return;
  }
  if (password.length < 6) {
    errorBox.textContent = "Пароль — не меньше 6 символов";
    return;
  }
  if (password !== password2) {
    errorBox.textContent = "Пароли не совпадают";
    return;
  }
  if (!f.agree.checked) {              // checked — отмечена ли галочка
    errorBox.textContent = "Нужно согласие с политикой конфиденциальности";
    return;
  }

  // такой email уже есть?
  let users = getUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      errorBox.textContent = "Пользователь с таким email уже зарегистрирован";
      return;
    }
  }

  // всё верно — сохраняем нового пользователя и сразу «входим»
  let newUser = { name: name, email: email, phone: phone, password: password };
  users.push(newUser);
  setData("users", users);
  setData("user", newUser);
  location.href = "account.html";
});
