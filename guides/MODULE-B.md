# Модуль Б — «Кухни мира» (Laravel + MySQL + API)

**Время:** 4 часа. **Стек:** PHP 8.2+, Laravel 12, MySQL, Sanctum, GD.  
**Что проверяют:** админ-панель по шаблону и REST API по спецификации.

Модуль большой. Поэтому **сначала решение о составе**, потом код. Не пытаться сделать все 33 балла: на 4 часа выбираем блоки с лучшим отношением «балл / строки».

## 0. Решение о составе (10 минут)

Прочитать критерии Б и отметить, что точно делаем:

| Блок | Баллы | Решение |
|---|---:|---|
| Каркас, `/admin`, шаблон, качество кода, 3НФ | ~4.7 | делать |
| Авторизация админа + сообщения | 1.2 | делать |
| CRUD рецептов + валидация + подсветка | 2.6 | делать |
| Миниатюры 350×200 webp + водяной знак + перегенерация | 3.2 | делать |
| Фильтры + сортировки + пагинация по 5 | 2.0 | делать |
| `formatted_time` | 0.5 | делать |
| API: auth, регистрация, 401/403/422 | 2.9 | делать |
| API: список и карточка рецепта | 1.8 | делать |
| API: избранное | 0.7 | делать |
| API: покупка + webhook | 3.35 | делать |
| Bootstrap: пагинация + выбор фото по умолчанию | 2.0 | делать |
| Админ-CRUD категорий и ингредиентов | 2.7 | **пропустить** |
| Отдельный админ-CRUD шагов | 2.15 | **закрыть формой рецепта** |
| Админ-заказы | 1.0 | **пропустить** |
| API: `steps/complete` + `progress` | 0.4 | **пропустить** |

Итог — примерно 25 баллов. Это не «всё», но это то, что реально написать и отладить за 4 часа.

Сразу создать Laravel-проект, `.env` с MySQL, `php artisan key:generate`, `php artisan storage:link`, Git. Первый коммит — каркас.

### Что должно получиться в файлах

- `app/Http/Controllers/AdminController.php` — вход, CRUD рецептов, фильтры, изображения;
- `app/Http/Controllers/ApiController.php` — все API-методы;
- `app/Models/` — `User`, `Recipe`, `Category`, `Ingredient`, `RecipeImage`, `Step`, `Favorite`, `Purchase`;
- `app/Http/Middleware/EnsureUserHasUserRole.php` — 403 для админского токена;
- `database/migrations/*_create_domain_tables.php` — схема;
- `database/seeders/DatabaseSeeder.php` — доступы, категории, ингредиенты, рецепты;
- `resources/views/layout.blade.php`, `login.blade.php`, `recipes.blade.php`;
- `routes/web.php`, `routes/api.php`;
- `bootstrap/app.php` — префикс `recipe-api` и JSON-исключения.

## 1. Схема БД и доступы (20 минут)

Сделать одну миграцию на домен. Таблицы:

- `users`: `name`, `email unique`, `password`, `role enum('admin','user')`;
- `categories`: `name` (40, unique);
- `ingredients`: `title` (20, unique), `unit enum('шт','л','кг','мг','ст.л.')`;
- `recipes`: `title` (20), `description` (255), `cooking_time`, `difficulty enum('легко','средне','сложно')`, `price decimal(10,2)`, `category_id` (restrict on delete), `user_id` (nullable), `timestamps`, `softDeletes`;
- `recipe_ingredient`: `recipe_id`, `ingredient_id`, `quantity`, `unit`, unique(`recipe_id`,`ingredient_id`);
- `recipe_images`: `recipe_id`, `path`, `thumbnail`, `is_default`;
- `steps`: `recipe_id`, `title` (40), `description` (255), `order`;
- `favorites`: `user_id`, `recipe_id`, unique пара, timestamps;
- `purchases`: `user_id`, `recipe_id`, `total_amount`, `status enum('pending','paid','failed','expired')`, `paid_at`, `expires_at`, `order_number unique`, timestamps;
- `personal_access_tokens` — из Sanctum.

Почему `purchases` и `favorites` можно создать сразу, хотя API покупок будет позже: это простая схема, таблицы до своего раздела просто не используются. Если хочется строго по ТЗ — вынеси их в отдельную миграцию и добавь на шаге API.

Сидер:

- `admin@champ2026.lan` / `champ2026`, роль `admin`;
- `user@champ2026.lan` / `Champ2026`, роль `user`;
- 4 категории;
- 10–12 ингредиентов;
- 7–8 рецептов: разная сложность, время (включая <15, 60–120, >120), цена (0 и >100), все категории, у каждого 2 изображения; один рецепт мягко удалить;
- у рецептов должны быть ингредиенты и шаги, иначе фильтры/карточка будут пустыми.

Пароль хешируется кастом `'password' => 'hashed'` в модели `User`.

**Баллы:** 3НФ 0.35, шаблон/качество — позже, доступы нужны для всех проверок.

## 2. Каркас админки и вход (35 минут)

### 2.1. Шаблон и layout

Взять **выданный** Bootstrap-шаблон. Сделать:

- `resources/views/layout.blade.php` — шапка, контейнер, `@yield('content')`, вывод `session('success')` и общих ошибок;
- `resources/views/login.blade.php` — экран входа;
- `resources/views/recipes.blade.php` — список + форма.

Сразу проверить шаблон:

- подключён CSS/JS шаблона;
- видны `.invalid-feedback`, `.is-invalid`, таблицы, пагинация, карточки;
- на странице входа сообщение об ошибке выводится **под формой**.

Ловушка: если шаблон — урезанная локальная сборка Bootstrap, в ней может не быть правила

```css
.is-invalid ~ .invalid-feedback { display: block; }
```

Тогда все сообщения валидации окажутся скрытыми. Это надо проверить в первом же форме.

### 2.2. Маршруты

```text
GET  /                     -> редирект на /admin/recipes
GET  /admin/login          -> форма
POST /admin/login          -> вход
POST /admin/logout         -> выход
GET  /admin/recipes        -> список
GET  /admin/recipes/create -> форма создания
POST /admin/recipes        -> сохранение
GET  /admin/recipes/{id}/edit
PUT/PATCH /admin/recipes/{id}
DELETE /admin/recipes/{id}
PATCH /admin/recipes/{id}/restore
DELETE /admin/recipes/{id}/force-delete
```

Все, кроме логина, — под `auth`. Проверка роли — в контроллере входа: пускать только `role === 'admin'`.

### 2.3. Вход

- валидация: `email required|email`, `password required`, сообщения на русском;
- `Auth::attempt(...)`;
- если не admin — `Auth::logout()` и `back()->withInput()->with('auth_error', 'Неправильный логин или пароль')`;
- при успехе — `session()->regenerate()` и редирект на список рецептов;
- ошибка неверных данных — отдельным блоком под формой, текст дословно;
- выход: `Auth::logout()`, invalidate, regenerateToken, редирект на логин.

Баллы: доступность `/admin` 0.3, шаблон 0.5+2, вход 0.4, только админ 0.1, ошибки 0.35+0.35.

## 3. Рецепты: CRUD, форма, валидация (60–70 минут)

### 3.1. Форма

Поля строго из ТЗ:

- название — 20;
- описание — 50–250;
- время — целое ≥1;
- сложность — `легко/средне/сложно`;
- цена — `0` или `>100`;
- категория — из таблицы;
- ингредиенты — минимум 1 (select + количество + единица);
- шаги — минимум 1 (название ≤40, описание ≤255);
- изображения — **минимум 2** при создании; при редактировании можно добавлять/удалять, но должно остаться ≥2; каждое ≤2 МБ, ≥500×500, jpg/jpeg/png/webp.

Цена: `0` — бесплатно, иначе `>100`. Значение `1…100` — ошибка.

### 3.2. Валидация и подсветка

Каждое поле:

- `@error('field') is-invalid @enderror`;
- рядом `<div class="invalid-feedback">{{ $message }}</div>`;
- для вложенных: `ingredients.$index.ingredient_id`, `steps.$index.title` и т.д.

Проверка: отправить пустую форму — под каждым полем сообщение, поле красное. Это 0.3 + 0.45.

### 3.3. CRUD и soft delete

- `store`: `Recipe::create`, синхронизация ингредиентов, пересоздание шагов, загрузка изображений;
- `edit/update`: загрузка связей, обновление, удаление выбранных изображений;
- `destroy`: мягкое удаление;
- `restore`: восстановление;
- `forceDelete`: удалить каталог файлов и запись окончательно.

Список показывает **все** рецепты, включая удалённые, с бейджем «Помечен на удаление» и кнопками «Восстановить» / «Удалить окончательно».

Баллы: создание 0.4, валидация 0.3, ошибки 0.45, редактирование 0.5, удаление 0.5.

## 4. Изображения: миниатюры и водяной знак (35–45 минут)

Делать после того, как рецепт уже сохраняется, иначе не с чем проверять.

При загрузке:

1. Сохранить **оригинал** в `storage/app/public/recipes/{id}/`.
2. Создать миниатюру 350×200 **webp**:
   - открыть исходник (`imagecreatefromjpeg/png/webp`);
   - вычислить `scale = min(350 / width, 200 / height)` — это `contain`, пропорции сохраняются;
   - создать холст 350×200, залить белым;
   - вписать изображение по центру через `imagecopyresampled`;
   - наложить водяной знак: название рецепта, правый нижний угол, TTF-шрифт, полупрозрачная подложка;
   - сохранить `thumb_350x200_*.webp` (качество ~85).
3. Записать в `recipe_images` путь оригинала и миниатюры.

При редактировании:

- если изменилось название — **перегенерировать** все миниатюры;
- если изображение удалили — удалить и оригинал, и миниатюру;
- при окончательном удалении рецепта — удалить всю папку.

Выбор главного изображения: radio `existing_{id}` / `new_{index}`, обновить `is_default` так, чтобы он был ровно один.

Баллы: главное изображение 0.75, миниатюра 1 + 0.75, водяной знак 0.7 + 0.75, редактирование 0.5, удаление 0.5.

Ловушки:

- водяной знак должен быть именно **текстом названия**, а не логотипом;
- оригиналы нельзя удалять после создания миниатюры;
- `imagecopyresampled` с неправильным масштабом обрежет фото — нужен `contain`;
- при смене названия обновлять миниатюры, иначе теряется 0.75.

## 5. Список, фильтры, сортировки, пагинация, время (30 минут)

Список:

- `withTrashed()`, `with(['category','images'])`;
- поля: изображение по умолчанию, название (+ бейдж удаления), `formatted_time`, цена (или «Бесплатно»), сложность, категория, действия;
- `paginate(5)->withQueryString()`.

Фильтры:

- сложность;
- время: `<=15`, `60–120`, `>120`;
- категория;
- цена: `0` — без ограничения, иначе `price <= value`.

Сортировки:

- `newest_desc` / `newest_asc`;
- `time_asc` / `time_desc`;
- по умолчанию `newest_desc` и выбранный пункт в select.

`formatted_time`:
- 120 → «2 часа»;
- 80 → «1 час 20 минут»;
- 25 → «25 минут»;
- падежи не важны.

Баллы: 4 фильтра 1.05, сортировки 0.9, пагинация 0.3, просмотр 0.4, время 0.5.

Ловушка: `$request->only([...])` возвращает только присутствующие ключи. Если первый заход в `/admin/recipes` без query-строки, `$filters['difficulty']` даст `Undefined array key`. Собирай фильтры через `array_merge` с `null`-дефолтами.

## 6. Ингредиенты (ТЗ) — что делать на 4 часа

В задании есть отдельный CRUD ингредиентов. К этому моменту он стоит 0.85 балла и ~80 строк. Решение: **не делать отдельную админку**, но обязательно:

- создать таблицу и сидер;
- в форме рецепта дать select ингредиента, количество и единицу;
- при сохранении синхронизировать pivot.

Так «хотя бы 1 ингредиент» и отображение в API работают.

Если останется 20 минут: простая страница `/admin/ingredients` — список, create, edit, delete; правила `title unique|max:20`, `unit in`; при удалении `detach` из рецептов. Это +0.85. Запрет удаления категории с рецептами сюда не относится — это категории.

## 7. Категории (ТЗ) — что делать на 4 часа

Аналогично: **пропустить CRUD**, но таблицу и сидер сделать сразу, потому что категория обязательна в форме рецепта.

Если останется время: `/admin/categories` — create/edit/delete, `name unique|max:40`, удаление запрещено, если `recipes()->exists()`. Это 1.85 балла; делать только после API.

## 8. Шаги (ТЗ) — закрыть формой рецепта

Отдельную админку шагов не делать. В форме рецепта уже есть строки шагов; на update:

- удалить старые шаги рецепта;
- создать заново из отправленных строк с `order = index + 1`.

Это закрывает «создаются/просматриваются/редактируются/удаляются» и валидацию каждого шага без отдельного CRUD. При очистке строки шаг исчезает.

## 9. Заказы (ТЗ) — пропустить

1.0 балл за список заказов, пагинацию и удаление только `failed/expired`. На 4 часа это ~100 строк. Пропустить. Если останется время — простая таблица `purchases` с email, рецептом, суммой, статусом; `paginate(5)`; кнопка удаления только для двух статусов.

## 10. API (70–90 минут)

Префикс — `recipe-api`. Все ответы JSON. Sanctum Bearer.

### 10.1. Доступ

- публичные: `POST /register`, `POST /auth`, `POST /webhook`;
- защищённые: `auth:sanctum` + проверка роли `user`; админский токен → 403;
- 401 — ровно `{"message":"Unauthenticated"}`;
- 403 — ровно `{"message":"Forbidden for you"}`;
- 422 — `{"message":"Invalid fields","errors":{...}}`.

В Laravel 12 это удобно сделать в `bootstrap/app.php` через `shouldRenderJsonWhen` и `render` для `AuthenticationException`/`ValidationException`, либо через middleware. Главное — точные тела и коды.

### 10.1.1. Маршруты

| Метод | Путь | Доступ |
|---|---|---|
| POST | `/register` | публичный |
| POST | `/auth` | публичный |
| POST | `/webhook` | публичный |
| GET | `/recipes` | user |
| GET | `/recipes/{id}` | user |
| POST | `/favorites` | user |
| GET | `/favorites` | user |
| DELETE | `/favorites/{recipeId}` | user |
| POST | `/purchase` | user |
| GET | `/purchases` | user |
| GET | `/purchase/{id}` | user |
| POST | `/steps/{stepId}/complete` | user — **пропускаем** |
| GET | `/purchase/{id}/progress` | user — **пропускаем** |

Все пути — от префикса `/recipe-api/`.

### 10.2. Регистрация

Валидация:

- email: required, email, unique;
- password: required, min 5, только латиница/цифры/`#_-$.`, минимум одна строчная, одна прописная, один спецсимвол.

Успех: 201 `{"success":true}`. Пароль в БД — хеш. Роль всегда `user`; админа через API создать нельзя.

### 10.3. Авторизация

- email/password required;
- `Hash::check`;
- ошибка: 422 `{"message":"Invalid data","errors":{"email":["Invalid credentials"]}}`;
- успех: 200 `{"token":"..."}`.

### 10.4. `GET /recipes`

Query: `page`, `per_page`, `category_id`, `difficulty`, `time_min`, `time_max`, `price_min`, `price_max`, `sort`.

- мягко удалённые **не** попадают;
- сортировки: `newest_desc`, `newest_asc`, `time_asc`, `time_desc`;
- ответ: `current_page`, `data`, `first_page_url`, `from`, `last_page`, `last_page_url`, `next_page_url`, `path`, `per_page`, `prev_page_url`, `to`, `total`;
- в `data`: id, title, description, cooking_time, difficulty, price, category{id,name}, default_image, formatted_time, created_at.

Можно собрать ответ из `$paginator->toArray()`, убрать `links` и заменить `data` на свой map. Это короче ручного перечисления.

### 10.5. `GET /recipes/{id}`

Плюс `images` (path, thumbnail, is_default), `ingredients` (id, title, pivot.quantity, pivot.unit), `steps` (id, title, description, order), `formatted_time`. Не найден — 404 `Recipe not found`.

### 10.6. Избранное

- `POST /favorites` `{recipe_id}`: 201 success + message; уже есть — 409; нет рецепта — 404;
- `GET /favorites`: массив рецептов + `favorited_at`;
- `DELETE /favorites/{recipeId}`: 200 success + message; нет — 404.

### 10.7. Покупка

`POST /purchase` `{recipe_id}`:

- бесплатный — 400 `{"message":"This recipe is free"}`;
- нет рецепта — 404;
- платный — 201: `purchase_id`, `status: "pending"`, `payment_link` с `order_id` и URL webhook, `expires_at` = сейчас + 1 минута.

`order_number` — уникальный номер заказа; в webhook его ищут по **md5**.

`GET /purchases` — список покупок пользователя по примеру.  
`GET /purchase/{id}` — покупка + рецепт + шаги + `is_completed`/`completed_at`.

### 10.8. Webhook

`POST /webhook`:

- найти покупку по `md5(order_number)` (числовой id — как запасной вариант);
- нет — 404 `Purchase not found`;
- статус `paid` — 409 `Recipe already purchased`;
- статус `failed` — 408;
- карта: валидна только `123456789`, иначе статус `failed` и 408;
- `status` из body `failed/error/declined/cancelled` → 408;
- время истекло — 419 `Time is left`;
- иначе — 200 `{"message":"Success"}`, статус `paid`, `paid_at`, `expires_at = null`.

### 10.9. Что пропустить

`POST /steps/{stepId}/complete` и `GET /purchase/{id}/progress` — 0.4 балла, ~40 строк. Пропустить, если не осталось времени.

## 11. Финальная проверка

- [ ] `/admin` открывается, логин `admin@champ2026.lan / champ2026` работает.
- [ ] Неверный пароль — «Неправильный логин или пароль» под формой.
- [ ] Создание рецепта: каждое поле, 2 изображения, ингредиенты, шаги.
- [ ] Ошибки видны под полями, поля красные.
- [ ] Список: все рецепты, удалённые с бейджем, пагинация по 5.
- [ ] Фильтры/сортировки/`formatted_time` работают.
- [ ] Миниатюра 350×200 webp, водяной знак, перегенерация после смены названия.
- [ ] Мягкое удаление → восстановление → окончательное удаление с файлами.
- [ ] API: 401/403/422 точные; регистрация/авторизация; список/карточка; избранное; покупка; webhook.
- [ ] `migrate --seed` на чистой БД; `storage:link`; `.env`; права на storage.
- [ ] 4+ коммита; README с доступами и маршрутами.

**Про качество кода:** в минимальном решении комментариев почти нет. Это риск для 2 баллов. Добавить 5–10 коротких комментариев к классам/методам бизнес-логики (`AdminController`, `ApiController`, модели) — дешевле, чем любой новый CRUD.

## 12. Что сознательно не делать

- Отдельные админ-CRUD категорий/ингредиентов/шагов — 2.7+2.15 балла, но много строк.
- Админ-заказы — 1.0.
- `steps/complete` и `progress` — 0.4.
- Лишние сервисы/репозитории/FormRequest, если они не экономят время.
- Локальную страницу `/pay` — критериям достаточно `payment_link` с URL webhook.

## Если осталось 20 минут

1. Прогнать API: 401 без токена, 403 с админским, 422 на пустые поля.
2. Проверить минимум 2 изображения и что водяной знак обновляется после смены названия.
3. Проверить `/admin` на чистой БД после `migrate --seed`.
