# Модуль В — полный код по шагам

**Время:** 4 часа. **Стек:** Vue 3 + Vite + vue-router + axios.  
Код приведён полностью. Шаблон `bootstrap.min.css` — выданный/локальный; его не набирают с нуля, но в гайде он есть для сверки. Уведомления (2 балла) не реализованы: для них нужен адрес WebSocket-сервера и канал из документации API.

## 0. Каркас и служебные файлы (20 минут)

```bash
npm create vite@latest source -- --template vue
cd source
npm install
npm install vue-router axios
```

Создать `.env` (в Git не коммитить):

<!-- file: module-v/source/.env -->
````ini
VITE_API_BASE_URL=/recipe-api
VITE_CLIENT_LOGIN=xxxxxx
VITE_API_TIMEOUT=20000
VITE_TOKEN_KEY=auth_token
VITE_AUTH_SCHEME=Bearer
VITE_WS_ENABLED=true
VITE_WS_DRIVER=pusher
VITE_WS_KEY=app-key
VITE_WS_CLUSTER=mt1
VITE_WS_HOST=
VITE_WS_PORT=6001
VITE_WS_FORCE_TLS=false
VITE_WS_CHANNEL=recipes
VITE_DEMO_FALLBACK=true
````


Служебные файлы:

### `module-v/source/package.json`

<!-- file: module-v/source/package.json -->
````json
{
  "name": "kuhni-mira-spa",
  "version": "1.0.0",
  "private": true,
  "description": "SPA-приложение платформы рецептов «Кухни мира» (Модуль В). Vue 3 + Vite + vue-router + axios.",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview --host"
  },
  "dependencies": {
    "axios": "^1.7.7",
    "vue": "^3.5.12",
    "vue-router": "^4.4.5"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.1.4",
    "vite": "^5.4.10"
  }
}
````


### `module-v/source/vite.config.js`

<!-- file: module-v/source/vite.config.js -->
````js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Сборка SPA «Кухни мира»: результат — в папку dist, публикуется в корень хоста.
export default defineConfig({
    plugins: [vue()],
    base: '/',
});
````


### `module-v/source/index.html`

<!-- file: module-v/source/index.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
            name="description"
            content="Кухни мира — платформа рецептов: поиск, публикация и конструктор рецептов по ингредиентам."
        />
        <title>Кухни мира — платформа рецептов</title>
    </head>
    <body>
        <div id="app"></div>
        <script type="module" src="/src/main.js"></script>
    </body>
</html>
````


### `module-v/source/public/.htaccess`

<!-- file: module-v/source/public/.htaccess -->
````apache
# SPA history fallback: все запросы, кроме реальных файлов и папок,
# отдаются в index.html, чтобы работали прямые ссылки на маршруты vue-router.
# Файл автоматически попадает в dist/ при сборке (Vite копирует содержимое public/).
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
````


### `module-v/.gitignore`

<!-- file: module-v/.gitignore -->
````text
# ============================================================
#  Модуль В. Клиентская часть приложения «Кухни мира».
#  Зависимости и сборка игнорируются, исходники — коммитятся.
# ============================================================

# Зависимости
node_modules/
.npm/

# Сборка (публикуется на сервер отдельно, в репозиторий не коммитится)
source/dist/
dist/

# Логи
*.log

# ОС / редакторы
.DS_Store
Thumbs.db
.idea/
.vscode/
*.suo

# Локальные настройки окружения
source/.env.local
source/.env.*.local
````


## 1. Шаблон (10 минут)

**Куда:** `module-v/source/src/bootstrap.min.css`  
**Когда:** до экранов.  
**Что закрывает:** «Шаблон установлен и используется корректно» (2 балла), внешний вид всех страниц.

Проверить по коду/в браузере:

- `.form-control`, `.btn`, `.card`, `.row`, `.col-*`;
- `.is-invalid ~ .invalid-feedback { display: block; }` — иначе ошибки невидимы;
- `.btn-close` — иначе крестик удаления ингредиента не виден;
- `.position-fixed` — иначе модалка не перекрывает страницу;
- `.flex-wrap`, `.gap-2`, `.navbar-dark`, `.list-group`, `.col-md-5/7`.

<!-- file: module-v/source/src/bootstrap.min.css -->
````css
/*!
 * Локальная (офлайн) подборка утилит и компонентов, совместимая с разметкой Bootstrap 5.
 * CDN не используется — файл лежит в исходниках проекта.
 * Покрываются только те классы, которые применяются в приложении «Кухни мира».
 */

/* ============================================================
   1. Переменные темы (совместимы с именами переменных Bootstrap)
   ============================================================ */
:root {
  --bs-blue: #0d6efd;
  --bs-indigo: #6610f2;
  --bs-purple: #6f42c1;
  --bs-pink: #d63384;
  --bs-red: #dc3545;
  --bs-orange: #fd7e14;
  --bs-yellow: #ffc107;
  --bs-green: #198754;
  --bs-teal: #20c997;
  --bs-cyan: #0dcaf0;
  --bs-black: #000;
  --bs-white: #fff;
  --bs-gray: #6c757d;
  --bs-gray-dark: #343a40;
  --bs-gray-100: #f8f9fa;
  --bs-gray-200: #e9ecef;
  --bs-gray-300: #dee2e6;
  --bs-gray-400: #ced4da;
  --bs-gray-500: #adb5bd;
  --bs-gray-600: #6c757d;
  --bs-gray-700: #495057;
  --bs-gray-800: #343a40;
  --bs-gray-900: #212529;

  --bs-primary: #0d6efd;
  --bs-secondary: #6c757d;
  --bs-success: #198754;
  --bs-info: #0dcaf0;
  --bs-warning: #ffc107;
  --bs-danger: #dc3545;
  --bs-light: #f8f9fa;
  --bs-dark: #212529;

  --bs-primary-rgb: 13, 110, 253;
  --bs-body-color: #212529;
  --bs-body-bg: #fff;
  --bs-border-color: #dee2e6;
  --bs-border-radius: 0.375rem;
  --bs-font-sans-serif: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* ============================================================
   2. Базовые сбросы
   ============================================================ */
*,
*::before,
*::after {
  box-sizing: border-box;
}

/* ============================================================
   3. Контейнеры и сетка
   ============================================================ */
.container,
.container-fluid {
  width: 100%;
  padding-right: 0.75rem;
  padding-left: 0.75rem;
  margin-right: auto;
  margin-left: auto;
}

@media (min-width: 576px) {
  .container {
    max-width: 540px;
  }
}
@media (min-width: 768px) {
  .container {
    max-width: 720px;
  }
}
@media (min-width: 992px) {
  .container {
    max-width: 960px;
  }
}
@media (min-width: 1200px) {
  .container {
    max-width: 1140px;
  }
}
@media (min-width: 1400px) {
  .container {
    max-width: 1320px;
  }
}

.row {
  --bs-gutter-x: 1.5rem;
  --bs-gutter-y: 0;
  display: flex;
  flex-wrap: wrap;
  margin-top: calc(-1 * var(--bs-gutter-y));
  margin-right: calc(-0.5 * var(--bs-gutter-x));
  margin-left: calc(-0.5 * var(--bs-gutter-x));
}

.row > * {
  flex-shrink: 0;
  width: 100%;
  max-width: 100%;
  padding-right: calc(var(--bs-gutter-x) * 0.5);
  padding-left: calc(var(--bs-gutter-x) * 0.5);
  margin-top: var(--bs-gutter-y);
}

.col {
  flex: 1 0 0%;
}

.col-12 {
  flex: 0 0 auto;
  width: 100%;
}

@media (min-width: 576px) {
  .col-sm-6 {
    flex: 0 0 auto;
    width: 50%;
  }
}

@media (min-width: 768px) {
  .col-md-4 {
    flex: 0 0 auto;
    width: 33.33333333%;
  }
  .col-md-6 {
    flex: 0 0 auto;
    width: 50%;
  }
  .col-md-8 {
    flex: 0 0 auto;
    width: 66.66666667%;
  }
  .col-md-9 {
    flex: 0 0 auto;
    width: 75%;
  }
  .col-md-12 {
    flex: 0 0 auto;
    width: 100%;
  }
}

@media (min-width: 992px) {
  .col-lg-3 {
    flex: 0 0 auto;
    width: 25%;
  }
  .col-lg-4 {
    flex: 0 0 auto;
    width: 33.33333333%;
  }
  .col-lg-5 {
    flex: 0 0 auto;
    width: 41.66666667%;
  }
  .col-lg-6 {
    flex: 0 0 auto;
    width: 50%;
  }
  .col-lg-7 {
    flex: 0 0 auto;
    width: 58.33333333%;
  }
  .col-lg-8 {
    flex: 0 0 auto;
    width: 66.66666667%;
  }
  .col-lg-9 {
    flex: 0 0 auto;
    width: 75%;
  }
}

/* ============================================================
   4. Утилиты (display, flex, spacing, текст)
   ============================================================ */
.d-none {
  display: none !important;
}
.d-block {
  display: block !important;
}
.d-flex {
  display: flex !important;
}
.flex-column {
  flex-direction: column !important;
}
.flex-grow-1 {
  flex-grow: 1 !important;
}
.align-items-center {
  align-items: center !important;
}
.justify-content-center {
  justify-content: center !important;
}
.justify-content-between {
  justify-content: space-between !important;
}
.text-center {
  text-align: center !important;
}
.text-start {
  text-align: start !important;
}
.text-muted {
  color: var(--bs-gray-600) !important;
}
.text-danger {
  color: var(--bs-danger) !important;
}
.text-success {
  color: var(--bs-success) !important;
}
.w-100 {
  width: 100% !important;
}
.h-100 {
  height: 100% !important;
}
.mb-0 {
  margin-bottom: 0 !important;
}
.mb-1 {
  margin-bottom: 0.25rem !important;
}
.mb-2 {
  margin-bottom: 0.5rem !important;
}
.mb-3 {
  margin-bottom: 1rem !important;
}
.mb-4 {
  margin-bottom: 1.5rem !important;
}
.mt-3 {
  margin-top: 1rem !important;
}
.mt-4 {
  margin-top: 1.5rem !important;
}
.me-2 {
  margin-right: 0.5rem !important;
}
.ms-auto {
  margin-left: auto !important;
}
.py-4 {
  padding-top: 1.5rem !important;
  padding-bottom: 1.5rem !important;
}
.px-3 {
  padding-right: 1rem !important;
  padding-left: 1rem !important;
}
.rounded {
  border-radius: var(--bs-border-radius) !important;
}

/* ============================================================
   5. Кнопки
   ============================================================ */
.btn {
  display: inline-block;
  font-family: inherit;
  font-weight: 500;
  line-height: 1.5;
  color: var(--bs-body-color);
  text-align: center;
  text-decoration: none;
  vertical-align: middle;
  cursor: pointer;
  user-select: none;
  background-color: transparent;
  border: 1px solid transparent;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border-radius: var(--bs-border-radius);
  transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out, border-color 0.15s ease-in-out,
    box-shadow 0.15s ease-in-out;
}
.btn:hover {
  text-decoration: none;
}
.btn:disabled,
.btn.disabled {
  opacity: 0.65;
  pointer-events: none;
}

.btn-sm {
  padding: 0.25rem 0.6rem;
  font-size: 0.875rem;
  border-radius: 0.25rem;
}
.btn-lg {
  padding: 0.65rem 1.25rem;
  font-size: 1.125rem;
  border-radius: 0.5rem;
}

.btn-primary {
  color: #fff;
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}
.btn-primary:hover {
  filter: brightness(0.92);
}

.btn-secondary {
  color: #fff;
  background-color: var(--bs-secondary);
  border-color: var(--bs-secondary);
}
.btn-secondary:hover {
  filter: brightness(0.92);
}

.btn-success {
  color: #fff;
  background-color: var(--bs-success);
  border-color: var(--bs-success);
}

.btn-danger {
  color: #fff;
  background-color: var(--bs-danger);
  border-color: var(--bs-danger);
}
.btn-danger:hover {
  filter: brightness(0.92);
}

.btn-outline-primary {
  color: var(--bs-primary);
  border-color: var(--bs-primary);
}
.btn-outline-primary:hover {
  color: #fff;
  background-color: var(--bs-primary);
}

.btn-outline-secondary {
  color: var(--bs-secondary);
  border-color: var(--bs-secondary);
}
.btn-outline-secondary:hover {
  color: #fff;
  background-color: var(--bs-secondary);
}

.btn-link {
  font-weight: 400;
  color: var(--bs-primary);
  text-decoration: underline;
  border: 0;
}

/* ============================================================
   6. Формы
   ============================================================ */
.form-group {
  margin-bottom: 1rem;
}

.form-label {
  display: inline-block;
  margin-bottom: 0.4rem;
  font-weight: 500;
}

.form-control,
.form-select {
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5;
  color: var(--bs-body-color);
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid var(--bs-gray-400);
  border-radius: var(--bs-border-radius);
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  appearance: none;
}

.form-select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 16px 12px;
  padding-right: 2.25rem;
}

.form-control:focus,
.form-select:focus {
  border-color: var(--bs-primary);
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.2);
}

.form-control[type='file'] {
  padding: 0.35rem 0.6rem;
}

.form-text {
  margin-top: 0.25rem;
  font-size: 0.825rem;
  color: var(--bs-gray-600);
}

.form-check {
  display: block;
  min-height: 1.5rem;
  padding-left: 1.7rem;
}
.form-check-input {
  float: left;
  width: 1.15rem;
  height: 1.15rem;
  margin-top: 0.2rem;
  margin-left: -1.7rem;
  vertical-align: top;
  background-color: #fff;
  border: 1px solid var(--bs-gray-400);
  border-radius: 0.25rem;
  appearance: none;
  cursor: pointer;
}
.form-check-input:checked {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='none' stroke='%23fff' stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='m6 10 3 3 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 0.9rem;
}
.form-check-label {
  cursor: pointer;
}

/* Подсветка полей с ошибкой (требование ТЗ) */
.is-invalid {
  border-color: var(--bs-danger) !important;
  background-color: #fff6f6;
}
.is-invalid:focus {
  box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.2);
}
.form-check-input.is-invalid {
  border-color: var(--bs-danger) !important;
  outline: 1px solid var(--bs-danger);
}

.invalid-feedback {
  display: none;
  width: 100%;
  margin-top: 0.3rem;
  font-size: 0.85rem;
  color: var(--bs-danger);
}

/* ============================================================
   7. Оповещения, значки, карточки
   ============================================================ */
.alert {
  position: relative;
  padding: 0.9rem 1rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: var(--bs-border-radius);
}
.alert-danger {
  color: #842029;
  background-color: #f8d7da;
  border-color: #f5c2c7;
}
.alert-success {
  color: #0f5132;
  background-color: #d1e7dd;
  border-color: #badbcc;
}
.alert-warning {
  color: #664d03;
  background-color: #fff3cd;
  border-color: #ffecb5;
}
.alert-info {
  color: #055160;
  background-color: #cff4fc;
  border-color: #b6effb;
}

.badge {
  display: inline-block;
  padding: 0.35em 0.6em;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  color: #fff;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border-radius: 0.375rem;
}
.bg-primary {
  background-color: var(--bs-primary) !important;
}
.bg-secondary {
  background-color: var(--bs-secondary) !important;
}
.bg-success {
  background-color: var(--bs-success) !important;
}
.bg-danger {
  background-color: var(--bs-danger) !important;
}
.bg-light {
  background-color: var(--bs-light) !important;
  color: var(--bs-body-color);
}
.rounded-pill {
  border-radius: 50rem !important;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  word-wrap: break-word;
  background-color: #fff;
  background-clip: border-box;
  border: 1px solid var(--bs-border-color);
  border-radius: 0.5rem;
}
.card-body {
  flex: 1 1 auto;
  padding: 1rem;
}
.card-title {
  margin-bottom: 0.5rem;
}
.card-text:last-child {
  margin-bottom: 0;
}
.card-img-top {
  width: 100%;
  border-top-left-radius: 0.5rem;
  border-top-right-radius: 0.5rem;
}

/* ============================================================
   8. Навигация
   ============================================================ */
.navbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0;
}
.navbar-brand {
  display: inline-flex;
  align-items: center;
  padding-top: 0.3rem;
  padding-bottom: 0.3rem;
  margin-right: 1rem;
  font-size: 1.25rem;
  text-decoration: none;
  white-space: nowrap;
}
.navbar-nav {
  display: flex;
  flex-direction: column;
  padding-left: 0;
  margin: 0;
  list-style: none;
}
.nav-link {
  display: block;
  padding: 0.5rem 0.75rem;
  text-decoration: none;
  transition: color 0.15s ease-in-out;
}
.navbar-collapse {
  display: none;
  flex-basis: 100%;
  flex-grow: 1;
}
.navbar-collapse.show {
  display: block;
}
.navbar-toggler {
  padding: 0.4rem 0.6rem;
  font-size: 1rem;
  line-height: 1;
  background-color: transparent;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 0.375rem;
  cursor: pointer;
}
.navbar-toggler-icon {
  display: inline-block;
  width: 1.5rem;
  height: 1.5rem;
  vertical-align: middle;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%280,0,0,0.65%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100%;
}

@media (min-width: 992px) {
  .navbar-expand-lg .navbar-collapse {
    display: flex !important;
    flex-basis: auto;
  }
  .navbar-expand-lg .navbar-toggler {
    display: none;
  }
  .navbar-nav {
    flex-direction: row;
    align-items: center;
  }
}

/* ============================================================
   9. Пагинация
   ============================================================ */
.pagination {
  display: flex;
  flex-wrap: wrap;
  padding-left: 0;
  margin: 1.5rem 0 0;
  list-style: none;
  gap: 0.25rem;
}
.page-link {
  display: block;
  padding: 0.4rem 0.75rem;
  color: var(--bs-primary);
  text-decoration: none;
  background-color: #fff;
  border: 1px solid var(--bs-border-color);
  border-radius: 0.375rem;
  cursor: pointer;
}
.page-link:hover {
  background-color: var(--bs-gray-100);
}
.page-item.active .page-link {
  color: #fff;
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}
.page-item.disabled .page-link {
  color: var(--bs-gray-500);
  pointer-events: none;
  background-color: #fff;
  border-color: var(--bs-border-color);
}

/* ============================================================
   10. Служебное
   ============================================================ */
.img-fluid {
  max-width: 100%;
  height: auto;
}
.visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* ============================================================
   11. Утилиты и компоненты, используемые в SPA
   ============================================================ */
.mt-2 {
  margin-top: 0.5rem !important;
}
.mt-auto {
  margin-top: auto !important;
}
.ms-1 {
  margin-left: 0.25rem !important;
}
.me-auto {
  margin-right: auto !important;
}
.gap-2 {
  gap: 0.5rem !important;
}
.g-3 {
  --bs-gutter-x: 1rem;
  --bs-gutter-y: 1rem;
}
.g-4 {
  --bs-gutter-x: 1.5rem;
  --bs-gutter-y: 1.5rem;
}
.flex-wrap {
  flex-wrap: wrap !important;
}
.justify-content-end {
  justify-content: flex-end !important;
}
.align-middle {
  vertical-align: middle !important;
}
.small {
  font-size: 0.875em;
}
.h3 {
  font-size: 1.75rem;
}
.h5 {
  font-size: 1.25rem;
}
.fw-bold {
  font-weight: 700 !important;
}
.border-primary {
  border-color: var(--bs-primary) !important;
}

.list-unstyled {
  padding-left: 0;
  list-style: none;
}
.list-group {
  display: flex;
  flex-direction: column;
  padding-left: 0;
  margin-bottom: 0;
  border-radius: var(--bs-border-radius);
}
.list-group-item {
  position: relative;
  display: block;
  padding: 0.5rem 1rem;
  color: var(--bs-body-color);
  text-decoration: none;
  background-color: #fff;
  border: 1px solid var(--bs-border-color);
}
.list-group-item + .list-group-item {
  border-top-width: 0;
}
.list-group-item:first-child {
  border-top-left-radius: inherit;
  border-top-right-radius: inherit;
}
.list-group-item:last-child {
  border-bottom-left-radius: inherit;
  border-bottom-right-radius: inherit;
}

.navbar-dark .navbar-brand,
.navbar-dark .navbar-nav .nav-link {
  color: rgba(255, 255, 255, 0.75);
}
.navbar-dark .navbar-brand:hover,
.navbar-dark .navbar-nav .nav-link:hover {
  color: #fff;
}
.bg-dark {
  background-color: #212529 !important;
}

.btn-outline-light {
  color: #f8f9fa;
  border-color: #f8f9fa;
}
.btn-outline-light:hover {
  color: #212529;
  background-color: #f8f9fa;
}

.btn-close {
  width: 1em;
  height: 1em;
  padding: 0;
  color: #000;
  background: transparent;
  border: 0;
  opacity: 0.5;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}
.btn-close::before {
  content: '×';
  display: block;
}
.btn-close-white {
  color: #fff;
  opacity: 0.8;
}

.position-fixed {
  position: fixed !important;
}
.top-0 {
  top: 0 !important;
}
.start-0 {
  left: 0 !important;
}

@media (min-width: 768px) {
  .col-md-5 {
    flex: 0 0 auto;
    width: 41.66666667%;
  }
  .col-md-7 {
    flex: 0 0 auto;
    width: 58.33333333%;
  }
}

/* Сообщения валидации видны только у полей с ошибкой (требование ТЗ) */
.is-invalid ~ .invalid-feedback,
.was-validated .form-control:invalid ~ .invalid-feedback {
  display: block;
}
````


## 2. Точка входа, App, роутер, API (30 минут)

### `module-v/source/src/main.js`

<!-- file: module-v/source/src/main.js -->
````js
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './bootstrap.min.css';

// Точка входа SPA: подключаем шаблон Bootstrap, роутер и корневой компонент.
createApp(App).use(router).mount('#app');
````


### `module-v/source/src/App.vue`

<!-- file: module-v/source/src/App.vue -->
````vue
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { token, setToken } from './api';

const router = useRouter();
const authed = ref(Boolean(token()));
router.afterEach(() => {
    authed.value = Boolean(token());
});

// Выход: очищаем токен и отправляем на страницу входа.
const logout = () => {
    setToken('');
    router.push('/login');
};
</script>

<template>
    <!-- Шапка с навигацией (пункты меняются в зависимости от авторизации) -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-3" id="main-nav">
        <router-link to="/" class="navbar-brand fw-bold" id="logo">🍲 Кухни мира</router-link>
        <div class="navbar-nav me-auto">
            <router-link to="/" class="nav-link">Рецепты</router-link>
            <router-link to="/constructor" class="nav-link">Конструктор</router-link>
            <router-link v-if="authed" to="/my" class="nav-link">Мои рецепты</router-link>
            <router-link v-if="authed" to="/recipes/new" class="nav-link">Создать рецепт</router-link>
        </div>
        <div class="navbar-nav">
            <router-link v-if="!authed" to="/login" class="nav-link">Войти</router-link>
            <router-link v-if="!authed" to="/register" class="nav-link">Регистрация</router-link>
            <button v-if="authed" type="button" class="btn btn-outline-light btn-sm" @click="logout">Выход</button>
        </div>
    </nav>

    <main class="container py-4">
        <router-view />
    </main>
</template>

<style>
/* Единый вид карточек рецептов во всех списках */
.card-img-top {
    height: 190px;
    object-fit: cover;
}
</style>
````


### `module-v/source/src/router.js`

<!-- file: module-v/source/src/router.js -->
````js
import { createRouter, createWebHistory } from 'vue-router';
import { token } from './api';
import LoginView from './views/LoginView.vue';
import RegisterView from './views/RegisterView.vue';
import RecipesListView from './views/RecipesListView.vue';
import RecipeView from './views/RecipeView.vue';
import MyRecipesView from './views/MyRecipesView.vue';
import RecipeFormView from './views/RecipeFormView.vue';
import ConstructorView from './views/ConstructorView.vue';

// Маршруты SPA. /recipes/new объявлен раньше /recipes/:id, иначе перехватится как id.
const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/login', component: LoginView, meta: { guest: 1 } },
        { path: '/register', component: RegisterView, meta: { guest: 1 } },
        { path: '/', component: RecipesListView },
        { path: '/recipes/new', component: RecipeFormView, meta: { auth: 1 } },
        { path: '/recipes/:id/edit', component: RecipeFormView, meta: { auth: 1 } },
        { path: '/recipes/:id', component: RecipeView },
        { path: '/my', component: MyRecipesView, meta: { auth: 1 } },
        { path: '/constructor', component: ConstructorView },
        { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
});

// Гвард: закрытые маршруты только с токеном, гостевые — только без него.
router.beforeEach((to) => {
    if (to.meta.auth && !token()) return '/login';
    if (to.meta.guest && token()) return '/';
});

export default router;
````


### `module-v/source/src/api.js`

<!-- file: module-v/source/src/api.js -->
````js
import axios from 'axios';

// Токен хранится только в localStorage — все остальные данные приходят с сервера.
export const token = () => localStorage.getItem('token') || '';
export const setToken = (value) => (value ? localStorage.setItem('token', value) : localStorage.removeItem('token'));

// Единый HTTP-клиент: Client уходит в КАЖДОМ запросе, Authorization — при наличии токена.
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/recipe-api' });
api.interceptors.request.use((config) => {
    config.headers.Client = import.meta.env.VITE_CLIENT_LOGIN || 'xxxxxx';
    const t = token();
    if (t) config.headers.Authorization = `Bearer ${t}`;
    return config;
});

// Приводит серверные 422-ошибки к объекту { поле: сообщение }.
export const fieldErrors = (error) => {
    const errors = error?.response?.data?.errors || {};
    return Object.fromEntries(
        Object.entries(errors).map(([field, list]) => [field, Array.isArray(list) ? list[0] : list]),
    );
};

// Текст общей ошибки запроса (или запасной вариант).
export const errorMessage = (error, fallback) => error?.response?.data?.message || fallback;

// Сервер может вернуть массив или объект пагинации — берём список рецептов.
export const asList = (payload) => (Array.isArray(payload) ? payload : payload?.data || []);

export default api;
````


Проверка: `Client` уходит в каждом запросе, токен — в `Authorization`, `/recipes/new` не перехватывается как `:id`.

## 3. Переиспользуемые компоненты (15 минут)

**Когда:** после того, как одинаковые поля/карточки встретились несколько раз. В готовом коде они используются во всех экранах.  
**Что закрывает:** «разбито на компоненты / переиспользуется код» в качестве JS.

### `module-v/source/src/components/Field.vue`

<!-- file: module-v/source/src/components/Field.vue -->
````vue
<script setup>
defineProps({
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, default: 'text' },
    error: { type: String, default: '' },
    required: Boolean,
    min: [String, Number],
});
const model = defineModel({ type: [String, Number], default: '' });
</script>

<template>
    <div>
        <label class="form-label" :for="id">{{ label }}</label>
        <input
            :id="id"
            v-model="model"
            :type="type"
            :min="min"
            :required="required"
            class="form-control"
            :class="{ 'is-invalid': error }"
        />
        <div v-if="error" class="invalid-feedback">{{ error }}</div>
    </div>
</template>
````


### `module-v/source/src/components/RecipeCard.vue`

<!-- file: module-v/source/src/components/RecipeCard.vue -->
````vue
<script setup>
defineProps({ recipe: { type: Object, required: true } });
</script>

<template>
    <article class="card h-100">
        <router-link :to="`/recipes/${recipe.id}`">
            <img
                v-if="recipe.default_image || recipe.image"
                :src="recipe.default_image || recipe.image"
                class="card-img-top"
                :alt="recipe.title"
            />
        </router-link>
        <div class="card-body d-flex flex-column">
            <h5 class="card-title">{{ recipe.title }}</h5>
            <p class="card-text text-muted small">{{ recipe.description }}</p>
            <p class="small mb-2">
                🔥 {{ recipe.calories }} ккал · ⏱ {{ recipe.formatted_time || recipe.cooking_time + ' мин' }}
            </p>
            <slot>
                <router-link :to="`/recipes/${recipe.id}`" class="btn btn-outline-primary btn-sm mt-auto"
                    >Подробнее</router-link
                >
            </slot>
        </div>
    </article>
</template>
````


## 4. Вход и регистрация (40 минут)

### `module-v/source/src/views/LoginView.vue`

<!-- file: module-v/source/src/views/LoginView.vue -->
````vue
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api, { setToken, fieldErrors, errorMessage } from '../api';
import Field from '../components/Field.vue';

const router = useRouter();
const form = ref({ email: '', password: '' });
const errors = ref({});
const message = ref('');

// Авторизация: 422-ошибки сервера показываем у полей, при успехе сохраняем токен.
const submit = async () => {
    errors.value = {};
    message.value = '';
    try {
        const { data } = await api.post('/auth', form.value);
        setToken(data.token || data.access_token);
        router.push('/');
    } catch (e) {
        errors.value = fieldErrors(e);
        message.value = errorMessage(e, 'Не удалось войти');
    }
};
</script>

<template>
    <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
            <h1 class="h3 mb-3">Вход</h1>
            <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
            <form class="card card-body" novalidate @submit.prevent="submit">
                <Field
                    id="login-email"
                    label="E-mail"
                    type="email"
                    v-model="form.email"
                    :error="errors.email"
                    required
                />
                <Field
                    class="mt-3"
                    id="login-password"
                    label="Пароль"
                    type="password"
                    v-model="form.password"
                    :error="errors.password"
                    required
                />

                <button type="submit" class="btn btn-primary mt-3">Войти</button>
                <p class="mt-2 mb-0">Нет аккаунта? <router-link to="/register">Зарегистрироваться</router-link></p>
            </form>
        </div>
    </div>
</template>
````


### `module-v/source/src/views/RegisterView.vue`

<!-- file: module-v/source/src/views/RegisterView.vue -->
````vue
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api, { fieldErrors, errorMessage } from '../api';
import Field from '../components/Field.vue';

const router = useRouter();
const form = ref({ email: '', name: '', password: '', password_confirmation: '', consent: false });
const errors = ref({});
const message = ref('');

// Регистрация: серверная валидация, при успехе — переход на страницу входа.
const submit = async () => {
    errors.value = {};
    message.value = '';
    if (form.value.password !== form.value.password_confirmation) {
        errors.value = { password: 'Пароли не совпадают' };
        return;
    }
    if (!form.value.consent) {
        errors.value = { consent: 'Подтвердите согласие на обработку персональных данных' };
        return;
    }
    try {
        await api.post('/register', form.value);
        router.push('/login');
    } catch (e) {
        errors.value = fieldErrors(e);
        message.value = errorMessage(e, 'Не удалось зарегистрироваться');
    }
};
</script>

<template>
    <div class="row justify-content-center">
        <div class="col-md-7 col-lg-6">
            <h1 class="h3 mb-3">Регистрация</h1>
            <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
            <form class="card card-body" novalidate @submit.prevent="submit">
                <Field id="reg-email" label="E-mail" type="email" v-model="form.email" :error="errors.email" required />
                <Field class="mt-3" id="reg-name" label="Имя" v-model="form.name" :error="errors.name" required />
                <Field
                    class="mt-3"
                    id="reg-password"
                    label="Пароль"
                    type="password"
                    v-model="form.password"
                    :error="errors.password"
                    required
                />
                <Field
                    class="mt-3"
                    id="reg-password2"
                    label="Повтор пароля"
                    type="password"
                    v-model="form.password_confirmation"
                    :error="errors.password_confirmation"
                    required
                />

                <div class="form-check mt-3">
                    <input
                        id="reg-consent"
                        v-model="form.consent"
                        type="checkbox"
                        required
                        class="form-check-input"
                        :class="{ 'is-invalid': errors.consent }"
                    />
                    <label class="form-check-label" for="reg-consent">Согласен на обработку персональных данных</label>
                    <div v-if="errors.consent" class="invalid-feedback">{{ errors.consent }}</div>
                </div>

                <button type="submit" class="btn btn-primary mt-3">Зарегистрироваться</button>
                <p class="mt-2 mb-0">Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
            </form>
        </div>
    </div>
</template>
````


Проверка: пустая форма → сообщения видны, поля красные; повтор пароля и чекбокс обязательны; успех → `/login` для регистрации и `/` для входа.

## 5. Список и просмотр (35 минут)

### `module-v/source/src/views/RecipesListView.vue`

<!-- file: module-v/source/src/views/RecipesListView.vue -->
````vue
<script setup>
import { ref, onMounted } from 'vue';
import api, { asList, errorMessage } from '../api';
import RecipeCard from '../components/RecipeCard.vue';

const recipes = ref([]);
const sort = ref('created_at_desc');
const message = ref('');

// Загрузка списка рецептов; выбранная сортировка уходит в query-параметр sort.
const load = async () => {
    message.value = '';
    try {
        const { data } = await api.get('/recipes', { params: { sort: sort.value } });
        recipes.value = asList(data);
    } catch (e) {
        message.value = errorMessage(e, 'Не удалось загрузить рецепты');
    }
};

onMounted(load);
</script>

<template>
    <h1 class="h3 mb-3">Рецепты народов мира</h1>

    <div class="row mb-3">
        <div class="col-md-5">
            <label class="form-label" for="sort">Сортировка</label>
            <select id="sort" v-model="sort" class="form-select" @change="load">
                <option value="created_at_desc">По дате создания (сначала новые)</option>
                <option value="created_at_asc">По дате создания (сначала старые)</option>
                <option value="cooking_time_asc">По времени приготовления (возрастание)</option>
                <option value="cooking_time_desc">По времени приготовления (убывание)</option>
                <option value="calories_asc">По калорийности (возрастание)</option>
                <option value="calories_desc">По калорийности (убывание)</option>
            </select>
        </div>
    </div>

    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>

    <div class="row g-3">
        <div v-for="r in recipes" :key="r.id" class="col-md-6 col-lg-4">
            <RecipeCard :recipe="r" />
        </div>
    </div>
</template>
````


### `module-v/source/src/views/RecipeView.vue`

<!-- file: module-v/source/src/views/RecipeView.vue -->
````vue
<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api, { errorMessage } from '../api';

const route = useRoute();
const recipe = ref(null);
const message = ref('');

// Просмотр одного рецепта: название, описание, калорийность, время, изображение, ингредиенты.
onMounted(async () => {
    try {
        const { data } = await api.get(`/recipes/${route.params.id}`);
        recipe.value = data;
    } catch (e) {
        message.value = errorMessage(e, 'Рецепт не найден');
    }
});
</script>

<template>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>

    <article v-else-if="recipe" class="row g-4">
        <div class="col-md-6">
            <img
                v-if="recipe.default_image || recipe.image"
                :src="recipe.default_image || recipe.image"
                class="img-fluid rounded"
                :alt="recipe.title"
            />
        </div>
        <div class="col-md-6">
            <h1 class="h3">{{ recipe.title }}</h1>
            <p class="mb-2">
                🔥 {{ recipe.calories }} ккал · ⏱ {{ recipe.formatted_time || recipe.cooking_time + ' мин' }}
            </p>
            <p>{{ recipe.description }}</p>

            <h2 class="h5 mt-4">Ингредиенты</h2>
            <ul class="list-group">
                <li v-for="i in recipe.ingredients || []" :key="i.id" class="list-group-item">
                    {{ i.title
                    }}<span v-if="i.pivot && i.pivot.quantity"> — {{ i.pivot.quantity }} {{ i.pivot.unit }}</span>
                </li>
            </ul>

            <router-link to="/" class="btn btn-outline-primary mt-3">К списку рецептов</router-link>
        </div>
    </article>
</template>
````


Проверка: 6 сортировок, карточки со всеми полями, ссылка на рецепт, ингредиенты с количеством/единицей.

## 6. Мои рецепты и удаление (25 минут)

### `module-v/source/src/views/MyRecipesView.vue`

<!-- file: module-v/source/src/views/MyRecipesView.vue -->
````vue
<script setup>
import { ref, onMounted } from 'vue';
import api, { asList } from '../api';
import RecipeCard from '../components/RecipeCard.vue';

const recipes = ref([]);
const pending = ref(null);

// Загрузка только своих рецептов.
const load = async () => {
    recipes.value = asList((await api.get('/recipes/my')).data);
};

// Удаление после подтверждения, затем обновление списка.
const remove = async () => {
    await api.delete(`/recipes/${pending.value.id}`);
    pending.value = null;
    await load();
};

onMounted(load);
</script>

<template>
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h1 class="h3 mb-0">Мои рецепты</h1>
        <router-link to="/recipes/new" class="btn btn-primary">Создать рецепт</router-link>
    </div>

    <div class="row g-3">
        <div v-for="r in recipes" :key="r.id" class="col-md-6 col-lg-4">
            <RecipeCard :recipe="r">
                <div class="d-flex gap-2 mt-auto">
                    <router-link :to="`/recipes/${r.id}/edit`" class="btn btn-secondary btn-sm"
                        >Редактировать</router-link
                    >
                    <button type="button" class="btn btn-danger btn-sm" @click="pending = r">Удалить</button>
                </div>
            </RecipeCard>
        </div>
    </div>

    <!-- Модальное подтверждение удаления -->
    <div
        v-if="pending"
        class="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style="background: rgba(0, 0, 0, 0.5); z-index: 1050"
    >
        <div class="card card-body" style="max-width: 400px">
            <p class="mb-3">Удалить рецепт «{{ pending.title }}»? Действие необратимо.</p>
            <div class="d-flex gap-2 justify-content-end">
                <button type="button" class="btn btn-outline-secondary" @click="pending = null">Отмена</button>
                <button type="button" class="btn btn-danger" @click="remove">Удалить</button>
            </div>
        </div>
    </div>
</template>
````


Проверка: карточки с изображением, редактированием и удалением; модалка `position: fixed`; после удаления список обновляется.

## 7. Создание и редактирование (45 минут)

### `module-v/source/src/views/RecipeFormView.vue`

<!-- file: module-v/source/src/views/RecipeFormView.vue -->
````vue
<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api, { asList, fieldErrors, errorMessage } from '../api';
import Field from '../components/Field.vue';

const route = useRoute();
const router = useRouter();
const id = computed(() => route.params.id);
const form = ref({ title: '', description: '', calories: '', cooking_time: '' });
const errors = ref({});
const message = ref('');
const file = ref(null);
const ingredients = ref([]);
const selected = ref([]);

// Справочник ингредиентов (алфавитный порядок); при редактировании — данные рецепта.
onMounted(async () => {
    const { data } = await api.get('/ingredients');
    ingredients.value = asList(data).sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    if (id.value) {
        const { data: r } = await api.get(`/recipes/${id.value}`);
        form.value = { title: r.title, description: r.description, calories: r.calories, cooking_time: r.cooking_time };
        selected.value = (r.ingredients || []).map((i) => i.id);
    }
});

// Отправка multipart/form-data: создание POST /recipes, правка POST + _method=PUT.
const submit = async () => {
    errors.value = {};
    message.value = '';
    const data = new FormData();
    Object.entries(form.value).forEach(([key, value]) => data.append(key, value));
    selected.value.forEach((item) => data.append('ingredients[]', item));
    if (file.value) data.append('image', file.value);
    try {
        if (id.value) {
            data.append('_method', 'PUT');
            await api.post(`/recipes/${id.value}`, data);
        } else {
            await api.post('/recipes', data);
        }
        router.push('/my');
    } catch (e) {
        errors.value = fieldErrors(e);
        message.value = errorMessage(e, 'Проверьте заполнение полей');
    }
};
</script>

<template>
    <h1 class="h3 mb-3">{{ id ? 'Редактирование рецепта' : 'Новый рецепт' }}</h1>
    <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>

    <form class="card card-body" novalidate @submit.prevent="submit">
        <Field id="f-title" label="Название" v-model="form.title" :error="errors.title" required />

        <label class="form-label mt-3" for="f-description">Описание</label>
        <textarea
            id="f-description"
            v-model="form.description"
            required
            rows="4"
            class="form-control"
            :class="{ 'is-invalid': errors.description }"
        ></textarea>
        <div v-if="errors.description" class="invalid-feedback">{{ errors.description }}</div>

        <div class="row">
            <div class="col-md-6">
                <Field
                    class="mt-3"
                    id="f-calories"
                    label="Калорийность, ккал"
                    type="number"
                    min="0"
                    v-model="form.calories"
                    :error="errors.calories"
                    required
                />
            </div>
            <div class="col-md-6">
                <Field
                    class="mt-3"
                    id="f-time"
                    label="Время, минут"
                    type="number"
                    min="1"
                    v-model="form.cooking_time"
                    :error="errors.cooking_time"
                    required
                />
            </div>
        </div>

        <label class="form-label mt-3" for="f-ingredients">Ингредиенты (Ctrl — несколько)</label>
        <select
            id="f-ingredients"
            v-model="selected"
            multiple
            size="6"
            class="form-select"
            :class="{ 'is-invalid': errors.ingredients }"
        >
            <option v-for="i in ingredients" :key="i.id" :value="i.id">{{ i.title }}</option>
        </select>
        <div v-if="errors.ingredients" class="invalid-feedback">{{ errors.ingredients }}</div>

        <label class="form-label mt-3" for="f-image">Изображение</label>
        <input
            id="f-image"
            type="file"
            accept="image/*"
            class="form-control"
            :class="{ 'is-invalid': errors.image }"
            @change="file = $event.target.files[0]"
        />
        <div v-if="errors.image" class="invalid-feedback">{{ errors.image }}</div>

        <div class="d-flex gap-2 mt-4">
            <button type="submit" class="btn btn-primary">{{ id ? 'Сохранить' : 'Опубликовать рецепт' }}</button>
            <router-link to="/my" class="btn btn-outline-secondary">Отмена</router-link>
        </div>
    </form>
</template>
````


Проверка: загрузка `FormData`, `ingredients[]`, `image`, `_method=PUT`; 422 раскладывается по полям; успех → `/my`.

## 8. Конструктор (40 минут)

### `module-v/source/src/views/ConstructorView.vue`

<!-- file: module-v/source/src/views/ConstructorView.vue -->
````vue
<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import api, { asList } from '../api';
import RecipeCard from '../components/RecipeCard.vue';

const ingredients = ref([]);
const selected = ref([]);
const recipes = ref([]);
const dragOver = ref(false);

// Ингредиенты в алфавитном порядке: доступные и выбранные.
const sorted = computed(() => [...ingredients.value].sort((a, b) => a.title.localeCompare(b.title, 'ru')));
const chosen = computed(() => sorted.value.filter((i) => selected.value.includes(i.id)));
const available = computed(() => sorted.value.filter((i) => !selected.value.includes(i.id)));

// Рецепты, содержащие ВСЕ выбранные ингредиенты; без выбора — весь список.
const load = async () => {
    try {
        const { data } = await api.get(selected.value.length ? '/recipes/search' : '/recipes', {
            params: { ingredients: selected.value, per_page: 50 },
        });
        recipes.value = asList(data);
    } catch (e) {
        const { data } = await api.get('/recipes', { params: { ingredients: selected.value, per_page: 50 } });
        recipes.value = asList(data);
    }
};

// HTML5 drag-and-drop: id ингредиента переносится в область «Выбрано».
const dragStart = (id, event) => event.dataTransfer.setData('text/plain', String(id));
const drop = (event) => {
    dragOver.value = false;
    const id = Number(event.dataTransfer.getData('text/plain'));
    if (id && !selected.value.includes(id)) selected.value.push(id);
};

// Изменение набора ингредиентов повторно запускает поиск.
watch(() => selected.value.slice().sort().join(','), load);

onMounted(async () => {
    const { data } = await api.get('/ingredients');
    ingredients.value = asList(data);
    await load();
});
</script>

<template>
    <h1 class="h3 mb-2">Конструктор рецептов</h1>
    <p class="text-muted">
        Перетащите ингредиенты в область «Выбрано» — покажем рецепты со всеми выбранными ингредиентами.
    </p>

    <div class="row g-3 mb-4">
        <div class="col-md-6">
            <section class="card card-body h-100">
                <h2 class="h5">Ингредиенты (А–Я)</h2>
                <ul class="list-unstyled mb-0 d-flex flex-wrap gap-2">
                    <li
                        v-for="i in available"
                        :key="i.id"
                        class="badge bg-secondary"
                        style="cursor: grab"
                        draggable="true"
                        @dragstart="dragStart(i.id, $event)"
                        @click="selected.push(Number(i.id))"
                    >
                        {{ i.title }}
                    </li>
                </ul>
            </section>
        </div>
        <div class="col-md-6">
            <section
                class="card card-body h-100"
                :class="{ 'border-primary': dragOver }"
                @dragover.prevent="dragOver = true"
                @dragleave="dragOver = false"
                @drop.prevent="drop"
            >
                <h2 class="h5">Выбрано</h2>
                <ul class="list-unstyled mb-0 d-flex flex-wrap gap-2">
                    <li v-for="i in chosen" :key="i.id" class="badge bg-primary">
                        {{ i.title }}
                        <button
                            type="button"
                            class="btn-close btn-close-white ms-1 align-middle"
                            aria-label="Убрать"
                            @click="selected = selected.filter((id) => id !== i.id)"
                        ></button>
                    </li>
                </ul>
                <p v-if="!chosen.length" class="text-muted mb-0">Перетащите сюда ингредиенты</p>
            </section>
        </div>
    </div>

    <h2 class="h5">Найдено рецептов: {{ recipes.length }}</h2>
    <div class="row g-3">
        <div v-for="r in recipes" :key="r.id" class="col-md-6 col-lg-4">
            <RecipeCard :recipe="r" />
        </div>
    </div>
</template>
````


Проверка: ингредиенты по алфавиту; drag-and-drop добавляет; крестик удаляет; при изменении — повторный `/recipes/search`; показываются рецепты со всеми выбранными ингредиентами.

## 9. Сборка и деплой (10 минут)

```bash
npm run build
```

- `source/dist` → корень хоста;
- `source` → папка `source`;
- `.htaccess` — SPA-fallback;
- `.env` — `VITE_API_BASE_URL`, `VITE_CLIENT_LOGIN`;
- токен — только `localStorage`;
- проверить гостя и авторизованного, консоль.

## 10. Финальный чек-лист

- [ ] прямые ссылки `/login`, `/recipes/1`, `/my`, `/constructor`;
- [ ] регистрация/вход: ошибки видны и поля подсвечены;
- [ ] список: 5 полей, 6 сортировок;
- [ ] просмотр: все поля + ингредиенты;
- [ ] «Мои»: изображение, edit, delete с модалкой;
- [ ] создание/редактирование: валидация 422, подсветка, файл, ингредиенты;
- [ ] конструктор: DnD, удаление, алфавит, пересчёт;
- [ ] 360 px без горизонтального скролла; `.invalid-feedback` виден; `.btn-close` виден;
- [ ] сборка, исходники в `source`, 2+ коммита.

## 11. Что не делать

- Уведомления без WebSocket-документации.
- Фильтры, если в разделе В есть только сортировки.
- Сложные stores/composables.
- Хранение данных в `localStorage`, кроме токена.
