# Модуль Б — полный код по шагам

**Время:** 4 часа. **Стек:** Laravel 12 + MySQL + Sanctum + GD.  
Код приведён полностью для всех файлов, которые пишем руками. Каркас Laravel (`vendor/`, `config/`, `public/index.php`, `bootstrap/providers.php`) создаётся генератором и в гайд не переписывается — это не ручной код.

## 0. Каркас и служебные файлы (15 минут)

```bash
composer create-project laravel/laravel module-b
cd module-b
php artisan install:api
```

Создать `.env` из `.env.example`, указать MySQL, `APP_URL`, выполнить:

```bash
php artisan key:generate
php artisan storage:link
```

Сразу решить состав: делаем админку рецептов, изображения, фильтры/сортировки, API auth/recipes/favorites/purchase/webhook. Пропускаем админ-CRUD категорий/ингредиентов, отдельные шаги, заказы, API `steps/complete` и `progress`. Это ~25 баллов из 33.

Служебные файлы (можно сверить, но они почти стандартные):

### `module-b/composer.json`

{{FILE:module-b/composer.json}}

### `module-b/.env.example`

{{FILE:module-b/.env.example}}

### `module-b/artisan`

{{FILE:module-b/artisan}}

### `module-b/.htaccess` — перенаправление в `public/`, если документ-рут нельзя изменить

{{FILE:module-b/.htaccess}}

## 1. Схема БД (20 минут)

**Куда:** `module-b/database/migrations/2026_01_01_000000_create_domain_tables.php`  
**Когда:** до моделей и сидера.  
**Что закрывает:** 3НФ, все таблицы, роли, связи, soft delete.

В миграции сразу и `users`, и домен, и `personal_access_tokens`. `purchases`/`favorites` можно создать здесь же: до раздела API они просто не используются. Если хочешь строго по ТЗ — вынеси их в отдельную миграцию позже.

{{FILE:module-b/database/migrations/2026_01_01_000000_create_domain_tables.php}}

## 2. Модели (15 минут)

**Куда:** `module-b/app/Models/`  
**Когда:** после миграции, до контроллеров.  
**Что закрывает:** связи, `formatted_time`, `default_image`, хеширование пароля, каскады.

Создать 8 файлов. Не добавлять сервисы/репозитории: для 4 часов достаточно Eloquent.

### `module-b/app/Models/User.php`

{{FILE:module-b/app/Models/User.php}}

### `module-b/app/Models/Category.php`

{{FILE:module-b/app/Models/Category.php}}

### `module-b/app/Models/Ingredient.php`

{{FILE:module-b/app/Models/Ingredient.php}}

### `module-b/app/Models/Recipe.php`

{{FILE:module-b/app/Models/Recipe.php}}

### `module-b/app/Models/RecipeImage.php`

{{FILE:module-b/app/Models/RecipeImage.php}}

### `module-b/app/Models/Step.php`

{{FILE:module-b/app/Models/Step.php}}

### `module-b/app/Models/Favorite.php`

{{FILE:module-b/app/Models/Favorite.php}}

### `module-b/app/Models/Purchase.php`

{{FILE:module-b/app/Models/Purchase.php}}

## 3. Сидер (15 минут)

**Куда:** `module-b/database/seeders/DatabaseSeeder.php`  
**Когда:** после моделей, до проверки списка.  
**Что закрывает:** доступы из ТЗ, категории, ингредиенты, 8 рецептов с разными фильтрами, 2 изображения у каждого, один мягко удалённый.

{{FILE:module-b/database/seeders/DatabaseSeeder.php}}

Проверка: `php artisan migrate:fresh --seed`; в БД 8 рецептов, у каждого 2 изображения, один `deleted_at` не null.

## 4. Админка: маршруты, контроллер, шаблоны (70 минут)

### 4.1. Маршруты

**Куда:** `module-b/routes/web.php`  
**Когда:** после моделей/сидера, перед контроллером.

{{FILE:module-b/routes/web.php}}

### 4.2. Привязка soft-deleted рецептов и пагинация

**Куда:** `module-b/app/Providers/AppServiceProvider.php`  
**Когда:** вместе с админкой, до проверки restore/force-delete.

{{FILE:module-b/app/Providers/AppServiceProvider.php}}

### 4.3. Контроллер админки

**Куда:** `module-b/app/Http/Controllers/AdminController.php`  
**Когда:** после маршрутов и моделей.  
**Что закрывает:** вход, CRUD, фильтры, сортировки, пагинацию, изображения, водяные знаки, soft delete.

В файле методы идут в порядке: `login` → `logout` → `index/create/store` → `edit/update` → `destroy/restore/forceDelete` → `listData` → `validateRecipe` → `syncIngredients/syncSteps` → `storeImages/storeImage` → `makeThumb/regenerateThumbs`. Не переставляй: так проще проверять по ТЗ.

{{FILE:module-b/app/Http/Controllers/AdminController.php}}

**Ловушка, которая реально всплыла при проверке:** `$request->only([...])` возвращает только **присутствующие** ключи. На первом заходе в `/admin/recipes` без query-строки `$filters['difficulty']` даёт `Undefined array key` и 500. Поэтому фильтры собираются через `array_merge` с `null`-дефолтами. Не заменяй это обратно на голый `only()`.

### 4.4. Layout

**Куда:** `module-b/resources/views/layout.blade.php`

{{FILE:module-b/resources/views/layout.blade.php}}

### 4.5. Экран входа

**Куда:** `module-b/resources/views/login.blade.php`

{{FILE:module-b/resources/views/login.blade.php}}

### 4.6. Список и форма рецепта

**Куда:** `module-b/resources/views/recipes.blade.php`

{{FILE:module-b/resources/views/recipes.blade.php}}

Проверка админки:

- `/admin` → редирект на список; неверный пароль → «Неправильный логин или пароль» под формой;
- пустая форма → ошибки под полями, `is-invalid`;
- 2 изображения обязательны; цена 0 или >100; описание 50–250; название ≤20;
- список: все рецепты, удалённые с бейджем, пагинация по 5;
- фильтры/сортировки/`formatted_time`;
- миниатюра 350×200 webp, водяной знак, перегенерация после смены названия;
- удаление → восстановление → окончательное удаление с файлами.

## 5. API (70 минут)

### 5.1. Конфигурация приложения

**Куда:** `module-b/bootstrap/app.php`  
**Когда:** к моменту API; до этого достаточно стандартного файла.  
**Что закрывает:** префикс `recipe-api`, JSON-исключения 401/422.

{{FILE:module-b/bootstrap/app.php}}

### 5.2. Middleware роли

**Куда:** `module-b/app/Http/Middleware/EnsureUserHasUserRole.php`

{{FILE:module-b/app/Http/Middleware/EnsureUserHasUserRole.php}}

### 5.3. Маршруты API

**Куда:** `module-b/routes/api.php`

{{FILE:module-b/routes/api.php}}

### 5.4. Контроллер API

**Куда:** `module-b/app/Http/Controllers/ApiController.php`  
**Когда:** после маршрутов.  
**Что закрывает:** register/auth, список/карточку, избранное, покупку, webhook.

Порядок методов: `register` → `login` → `webhook` → `recipes` → `recipe` → `favoriteStore/Index/Destroy` → `purchaseStore` → `purchases` → `purchaseShow` → `listRecipe/detailRecipe` → `findPurchase/orderNumber/paymentError`. `steps/complete` и `progress` сознательно отсутствуют.

{{FILE:module-b/app/Http/Controllers/ApiController.php}}

Проверка API (curl/Insomnia):

- без токена `/recipes` → 401 `{"message":"Unauthenticated"}`;
- с админским токеном → 403 `{"message":"Forbidden for you"}`;
- пустые данные → 422 `{"message":"Invalid fields","errors":{...}}`;
- register 201, auth 200 + token, recipes 200 (5 на страницу), recipe 200/404;
- favorites 201/409/404, GET 200, DELETE 200/404;
- purchase: бесплатный 400, платный 201 с `payment_link` и `expires_at`, список/детали 200;
- webhook: md5 заказа, paid 200, повтор 409, failed 408, карта не 123456789 408, истекло 419, нет покупки 404.

## 6. Финальная проверка и деплой

- [ ] `migrate:fresh --seed` на чистой MySQL;
- [ ] `admin@champ2026.lan / champ2026` и `user@champ2026.lan / Champ2026`;
- [ ] `/admin` и `/recipe-api/` доступны;
- [ ] `storage:link`, права на `storage/` и `bootstrap/cache/`;
- [ ] `.env` с MySQL и `APP_URL`;
- [ ] 4+ осмысленных коммита;
- [ ] добавить 5–10 коротких комментариев к классам/методам — это дешевле, чем ещё один CRUD, и закрывает «Качество кода».

## 7. Что не делать

- Отдельные админ-CRUD категорий/ингредиентов/шагов.
- Админ-заказы.
- `steps/complete` и `progress`.
- Лишние сервисы, репозитории, FormRequest.
- Локальную `/pay`.
