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

{{FILE:module-v/source/.env}}

Служебные файлы:

### `module-v/source/package.json`

{{FILE:module-v/source/package.json}}

### `module-v/source/vite.config.js`

{{FILE:module-v/source/vite.config.js}}

### `module-v/source/index.html`

{{FILE:module-v/source/index.html}}

### `module-v/source/public/.htaccess`

{{FILE:module-v/source/public/.htaccess}}

### `module-v/.gitignore`

{{FILE:module-v/.gitignore}}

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

{{FILE:module-v/source/src/bootstrap.min.css}}

## 2. Точка входа, App, роутер, API (30 минут)

### `module-v/source/src/main.js`

{{FILE:module-v/source/src/main.js}}

### `module-v/source/src/App.vue`

{{FILE:module-v/source/src/App.vue}}

### `module-v/source/src/router.js`

{{FILE:module-v/source/src/router.js}}

### `module-v/source/src/api.js`

{{FILE:module-v/source/src/api.js}}

Проверка: `Client` уходит в каждом запросе, токен — в `Authorization`, `/recipes/new` не перехватывается как `:id`.

## 3. Переиспользуемые компоненты (15 минут)

**Когда:** после того, как одинаковые поля/карточки встретились несколько раз. В готовом коде они используются во всех экранах.  
**Что закрывает:** «разбито на компоненты / переиспользуется код» в качестве JS.

### `module-v/source/src/components/Field.vue`

{{FILE:module-v/source/src/components/Field.vue}}

### `module-v/source/src/components/RecipeCard.vue`

{{FILE:module-v/source/src/components/RecipeCard.vue}}

## 4. Вход и регистрация (40 минут)

### `module-v/source/src/views/LoginView.vue`

{{FILE:module-v/source/src/views/LoginView.vue}}

### `module-v/source/src/views/RegisterView.vue`

{{FILE:module-v/source/src/views/RegisterView.vue}}

Проверка: пустая форма → сообщения видны, поля красные; повтор пароля и чекбокс обязательны; успех → `/login` для регистрации и `/` для входа.

## 5. Список и просмотр (35 минут)

### `module-v/source/src/views/RecipesListView.vue`

{{FILE:module-v/source/src/views/RecipesListView.vue}}

### `module-v/source/src/views/RecipeView.vue`

{{FILE:module-v/source/src/views/RecipeView.vue}}

Проверка: 6 сортировок, карточки со всеми полями, ссылка на рецепт, ингредиенты с количеством/единицей.

## 6. Мои рецепты и удаление (25 минут)

### `module-v/source/src/views/MyRecipesView.vue`

{{FILE:module-v/source/src/views/MyRecipesView.vue}}

Проверка: карточки с изображением, редактированием и удалением; модалка `position: fixed`; после удаления список обновляется.

## 7. Создание и редактирование (45 минут)

### `module-v/source/src/views/RecipeFormView.vue`

{{FILE:module-v/source/src/views/RecipeFormView.vue}}

Проверка: загрузка `FormData`, `ingredients[]`, `image`, `_method=PUT`; 422 раскладывается по полям; успех → `/my`.

## 8. Конструктор (40 минут)

### `module-v/source/src/views/ConstructorView.vue`

{{FILE:module-v/source/src/views/ConstructorView.vue}}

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
