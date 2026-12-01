// Shopsmart — Auth Module (Login & Registration with localStorage)
import { STORAGE_KEYS, setSession, escapeHtml } from './app.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function setFieldValidity(input, isValid, message) {
  if (!input) return;
  input.classList.toggle('is-invalid', !isValid);
  input.classList.toggle('is-valid', isValid);
  if (!isValid && message) {
    const feedback = input.parentElement?.querySelector('.invalid-feedback');
    if (feedback) {
      feedback.textContent = message;
    }
  }
}

function showFormAlert(form, message) {
  let alertBox = form.querySelector('.auth-form-alert');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.className = 'alert alert-danger auth-form-alert py-2 small';
    alertBox.setAttribute('role', 'alert');
    form.prepend(alertBox);
  }
  alertBox.innerHTML = escapeHtml(message);
  alertBox.classList.remove('d-none');
}

function clearFormAlert(form) {
  const alertBox = form.querySelector('.auth-form-alert');
  if (alertBox) alertBox.classList.add('d-none');
}

function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormAlert(form);

    const email = (emailInput?.value || '').trim().toLowerCase();
    const password = passwordInput?.value || '';

    const emailValid = EMAIL_REGEX.test(email);
    const passwordValid = password.length >= 8;

    setFieldValidity(emailInput, emailValid, 'Please provide a valid email address.');
    setFieldValidity(passwordInput, passwordValid, 'Password must be at least 8 characters.');

    if (!emailValid || !passwordValid) return;

    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === email && u.password === password);
    if (!user) {
      showFormAlert(form, 'Invalid email or password. Please try again.');
      return;
    }

    setSession(user);
    window.location.href = 'home.html';
  });
}

function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const nameInput = document.getElementById('registerName');
  const emailInput = document.getElementById('registerEmail');
  const passwordInput = document.getElementById('registerPassword');
  const confirmInput = document.getElementById('registerConfirmPassword');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormAlert(form);

    const name = (nameInput?.value || '').trim();
    const email = (emailInput?.value || '').trim().toLowerCase();
    const password = passwordInput?.value || '';
    const confirmPassword = confirmInput?.value || '';

    const nameValid = name.length >= 2;
    const emailValid = EMAIL_REGEX.test(email);
    const passwordValid = PASSWORD_REGEX.test(password);
    const confirmValid = confirmPassword.length > 0 && confirmPassword === password;

    setFieldValidity(nameInput, nameValid, 'Full name must be at least 2 characters.');
    setFieldValidity(emailInput, emailValid, 'Please enter a valid email address.');
    setFieldValidity(
      passwordInput,
      passwordValid,
      'Password must be at least 8 characters and include a letter and a number.'
    );
    setFieldValidity(confirmInput, confirmValid, 'Passwords must match.');

    if (!nameValid || !emailValid || !passwordValid || !confirmValid) return;

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setFieldValidity(emailInput, false, 'An account with this email already exists.');
      showFormAlert(form, 'An account with this email already exists.');
      return;
    }

    // Mock-only: plaintext password stored in localStorage for M2 client-side simulation.
    // Real bcrypt hashing is introduced in Milestone 5.
    const newUser = {
      id: `usr-${Date.now().toString(36)}`,
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);
    setSession(newUser);
    window.location.href = 'home.html';
  });
}

initLoginForm();
initRegisterForm();
