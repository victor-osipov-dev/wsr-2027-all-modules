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

<!-- file: module-b/composer.json -->
````json
{
    "name": "wsr/kitchens-of-the-world",
    "type": "project",
    "description": "«Кухни мира» — серверная часть приложения (Модуль Б): админ-панель на Laravel Blade и REST API.",
    "keywords": ["laravel", "admin", "api", "sanctum"],
    "license": "MIT",
    "require": {
        "php": "^8.2",
        "laravel/framework": "^12.0",
        "laravel/sanctum": "^4.0",
        "laravel/tinker": "^2.9"
    },
    "require-dev": {
        "fakerphp/faker": "^1.23",
        "mockery/mockery": "^1.6",
        "nunomaduro/collision": "^8.6",
        "phpunit/phpunit": "^11.5"
    },
    "autoload": {
        "psr-4": {
            "App\\": "app/",
            "Database\\Factories\\": "database/factories/",
            "Database\\Seeders\\": "database/seeders/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "Tests\\": "tests/"
        }
    },
    "scripts": {
        "post-autoload-dump": [
            "Illuminate\\Foundation\\ComposerScripts::postAutoloadDump",
            "@php artisan package:discover --ansi"
        ],
        "post-update-cmd": [
            "@php artisan vendor:publish --tag=laravel-assets --ansi --force"
        ],
        "post-root-package-install": [
            "@php -r \"file_exists('.env') || copy('.env.example', '.env');\""
        ],
        "post-create-project-cmd": [
            "@php artisan key:generate --ansi"
        ]
    },
    "extra": {
        "laravel": {
            "dont-discover": []
        }
    },
    "config": {
        "optimize-autoloader": true,
        "preferred-install": "dist",
        "sort-packages": true,
        "allow-plugins": {
            "php-http/discovery": true
        }
    },
    "minimum-stability": "stable",
    "prefer-stable": true
}
````


### `module-b/.env.example`

<!-- file: module-b/.env.example -->
````ini
APP_NAME="Кухни мира"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_TIMEZONE=Europe/Moscow
APP_URL=http://localhost

APP_LOCALE=ru

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=kitchens_world
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=file

FILESYSTEM_DISK=public
CACHE_STORE=file

LOG_CHANNEL=stack
LOG_LEVEL=debug
````


### `module-b/artisan`

<!-- file: module-b/artisan -->
````text
#!/usr/bin/env php
<?php

use Illuminate\Foundation\Application;
use Symfony\Component\Console\Input\ArgvInput;

define('LARAVEL_START', microtime(true));

require __DIR__.'/vendor/autoload.php';

/** @var Application $app */
$app = require_once __DIR__.'/bootstrap/app.php';

$status = $app->handleCommand(new ArgvInput);

exit($status);
````


### `module-b/.htaccess` — перенаправление в `public/`, если документ-рут нельзя изменить

<!-- file: module-b/.htaccess -->
````apache
<IfModule mod_rewrite.c>
    RewriteEngine On

    # Если публичный корень Apache нельзя настроить на /public,
    # этот файл прозрачно перенаправляет все запросы в /public.
    RewriteRule ^(.*)$ public/$1 [L]
</IfModule>
````


## 1. Схема БД (20 минут)

**Куда:** `module-b/database/migrations/2026_01_01_000000_create_domain_tables.php`  
**Когда:** до моделей и сидера.  
**Что закрывает:** 3НФ, все таблицы, роли, связи, soft delete.

В миграции сразу и `users`, и домен, и `personal_access_tokens`. `purchases`/`favorites` можно создать здесь же: до раздела API они просто не используются. Если хочешь строго по ТЗ — вынеси их в отдельную миграцию позже.

<!-- file: module-b/database/migrations/2026_01_01_000000_create_domain_tables.php -->
````php
<?php
return new class extends \Illuminate\Database\Migrations\Migration {
    public function up(): void
    {
        \Illuminate\Support\Facades\Schema::create('users', function ($table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['admin', 'user'])->default('user');
            $table->rememberToken();
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('personal_access_tokens', function ($table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('categories', function ($table) {
            $table->id();
            $table->string('name', 40)->unique();
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('ingredients', function ($table) {
            $table->id();
            $table->string('title', 20)->unique();
            $table->enum('unit', ['шт', 'л', 'кг', 'мг', 'ст.л.']);
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('recipes', function ($table) {
            $table->id();
            $table->string('title', 20);
            $table->string('description', 255);
            $table->unsignedInteger('cooking_time');
            $table->enum('difficulty', ['легко', 'средне', 'сложно']);
            $table->decimal('price', 10, 2)->default(0);
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
        \Illuminate\Support\Facades\Schema::create('recipe_ingredient', function ($table) {
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->foreignId('ingredient_id')->constrained('ingredients')->cascadeOnDelete();
            $table->decimal('quantity', 8, 2)->default(1);
            $table->enum('unit', ['шт', 'л', 'кг', 'мг', 'ст.л.'])->default('шт');
            $table->unique(['recipe_id', 'ingredient_id']);
        });
        \Illuminate\Support\Facades\Schema::create('recipe_images', function ($table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->string('path');
            $table->string('thumbnail');
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('steps', function ($table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->string('title', 40);
            $table->string('description', 255);
            $table->unsignedInteger('order')->default(1);
            $table->timestamps();
        });
        \Illuminate\Support\Facades\Schema::create('favorites', function ($table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'recipe_id']);
        });
        \Illuminate\Support\Facades\Schema::create('purchases', function ($table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('recipe_id')->constrained('recipes')->cascadeOnDelete();
            $table->decimal('total_amount', 10, 2);
            $table->enum('status', ['pending', 'paid', 'failed', 'expired'])->default('pending');
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->string('order_number')->unique();
            $table->timestamps();
        });
    }
    public function down(): void
    {
        \Illuminate\Support\Facades\Schema::dropAllTables();
    }
};
````


## 2. Модели (15 минут)

**Куда:** `module-b/app/Models/`  
**Когда:** после миграции, до контроллеров.  
**Что закрывает:** связи, `formatted_time`, `default_image`, хеширование пароля, каскады.

Создать 8 файлов. Не добавлять сервисы/репозитории: для 4 часов достаточно Eloquent.

### `module-b/app/Models/User.php`

<!-- file: module-b/app/Models/User.php -->
````php
<?php

namespace App\Models;

class User extends \Illuminate\Foundation\Auth\User
{
    use \Laravel\Sanctum\HasApiTokens;
    protected $guarded = [];
    protected $hidden = ['password', 'remember_token'];
    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }
    public function isRegularUser(): bool
    {
        return 'user' === $this->role;
    }
}
````


### `module-b/app/Models/Category.php`

<!-- file: module-b/app/Models/Category.php -->
````php
<?php

namespace App\Models;

class Category extends \Illuminate\Database\Eloquent\Model
{
    protected $guarded = [];
}
````


### `module-b/app/Models/Ingredient.php`

<!-- file: module-b/app/Models/Ingredient.php -->
````php
<?php

namespace App\Models;

class Ingredient extends \Illuminate\Database\Eloquent\Model
{
    public const UNITS = ['шт', 'л', 'кг', 'мг', 'ст.л.'];
    protected $guarded = [];
}
````


### `module-b/app/Models/Recipe.php`

<!-- file: module-b/app/Models/Recipe.php -->
````php
<?php

namespace App\Models;

class Recipe extends \Illuminate\Database\Eloquent\Model
{
    use \Illuminate\Database\Eloquent\SoftDeletes;
    public const DIFFICULTIES = ['легко', 'средне', 'сложно'];
    protected $guarded = [];
    protected function casts(): array
    {
        return ['cooking_time' => 'integer', 'price' => 'decimal:2'];
    }
    public function category()
    {
        return $this->belongsTo(Category::class);
    }
    public function images()
    {
        return $this->hasMany(RecipeImage::class)->orderBy('id');
    }
    public function steps()
    {
        return $this->hasMany(Step::class)->orderBy('order');
    }
    public function ingredients()
    {
        return $this->belongsToMany(Ingredient::class, 'recipe_ingredient')->withPivot(['quantity', 'unit']);
    }
    public function getFormattedTimeAttribute(): string
    {
        $h = intdiv((int) $this->cooking_time, 60);
        $m = (int) $this->cooking_time % 60;
        $text = trim(
            ($h ? $h . ' ' . ($h === 1 ? 'час' : 'часа') : '') .
                ' ' .
                ($m ? $m . ' ' . ($m === 1 ? 'минута' : 'минут') : ''),
        );
        return $text === '' ? '0 минут' : $text;
    }
    public function getDefaultImageUrlAttribute(): ?string
    {
        $image = $this->images->firstWhere('is_default', true) ?? $this->images->first();
        return $image ? '/storage/' . $image->thumbnail : null;
    }
}
````


### `module-b/app/Models/RecipeImage.php`

<!-- file: module-b/app/Models/RecipeImage.php -->
````php
<?php

namespace App\Models;

class RecipeImage extends \Illuminate\Database\Eloquent\Model
{
    protected $guarded = [];
}
````


### `module-b/app/Models/Step.php`

<!-- file: module-b/app/Models/Step.php -->
````php
<?php

namespace App\Models;

class Step extends \Illuminate\Database\Eloquent\Model
{
    protected $guarded = [];
}
````


### `module-b/app/Models/Favorite.php`

<!-- file: module-b/app/Models/Favorite.php -->
````php
<?php

namespace App\Models;

class Favorite extends \Illuminate\Database\Eloquent\Model
{
    protected $guarded = [];

    public function recipe()
    {
        return $this->belongsTo(Recipe::class);
    }
}
````


### `module-b/app/Models/Purchase.php`

<!-- file: module-b/app/Models/Purchase.php -->
````php
<?php

namespace App\Models;

class Purchase extends \Illuminate\Database\Eloquent\Model
{
    protected $guarded = [];
    protected function casts(): array
    {
        return ['total_amount' => 'decimal:2', 'paid_at' => 'datetime', 'expires_at' => 'datetime'];
    }
    public function recipe()
    {
        return $this->belongsTo(Recipe::class)->withTrashed();
    }
}
````


## 3. Сидер (15 минут)

**Куда:** `module-b/database/seeders/DatabaseSeeder.php`  
**Когда:** после моделей, до проверки списка.  
**Что закрывает:** доступы из ТЗ, категории, ингредиенты, 8 рецептов с разными фильтрами, 2 изображения у каждого, один мягко удалённый.

<!-- file: module-b/database/seeders/DatabaseSeeder.php -->
````php
<?php
namespace Database\Seeders;

use App\Models\Category;
use App\Models\Ingredient;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@champ2026.lan'],
            ['name' => 'Администратор', 'password' => 'champ2026', 'role' => 'admin'],
        );
        User::updateOrCreate(
            ['email' => 'user@champ2026.lan'],
            ['name' => 'Иван Пользователь', 'password' => 'Champ2026', 'role' => 'user'],
        );
        collect(['Первые блюда', 'Вторые блюда', 'Салаты', 'Десерты'])->each(
            fn($name) => Category::firstOrCreate(['name' => $name]),
        );
        collect([
            'Свекла' => 'шт',
            'Капуста' => 'кг',
            'Картофель' => 'кг',
            'Морковь' => 'кг',
            'Лук' => 'шт',
            'Мясо' => 'кг',
            'Мука' => 'кг',
            'Молоко' => 'л',
            'Яйцо' => 'шт',
            'Сахар' => 'кг',
            'Сыр' => 'кг',
        ])->each(fn($unit, $title) => Ingredient::firstOrCreate(['title' => $title], ['unit' => $unit]));
        $recipes = [
            [
                'Борщ',
                'Классический борщ с говядиной, свеклой и капустой. Наваристый и ароматный.',
                120,
                'средне',
                0,
                'Первые блюда',
                [['Свекла', 2, 'шт'], ['Капуста', 0.5, 'кг'], ['Мясо', 0.7, 'кг']],
                [['Подготовка', 'Сварить бульон из мяса.'], ['Овощи', 'Нарезать свеклу и капусту.']],
            ],
            [
                'Окрошка',
                'Летняя окрошка на кефире с картофелем, яйцом и свежей зеленью. Освежающий вкус.',
                25,
                'легко',
                0,
                'Первые блюда',
                [['Картофель', 0.3, 'кг'], ['Яйцо', 3, 'шт'], ['Молоко', 0.5, 'л']],
                [['Отварить', 'Отварить картофель и яйца.'], ['Смешать', 'Нарезать и залить кефиром.']],
            ],
            [
                'Плов',
                'Мастер-класс по приготовлению рассыпчатого узбекского плова с говядиной и специями.',
                150,
                'сложно',
                350.0,
                'Вторые блюда',
                [['Мясо', 1, 'кг'], ['Морковь', 0.5, 'кг'], ['Лук', 3, 'шт']],
                [['Зирвак', 'Обжарить мясо с луком и морковью.'], ['Томление', 'Томить под крышкой 40 минут.']],
            ],
            [
                'Медовик',
                'Мастер-класс по приготовлению нежного медового торта с кремом из сметаны. Пошагово.',
                200,
                'сложно',
                500.0,
                'Десерты',
                [['Мука', 0.5, 'кг'], ['Молоко', 0.5, 'л'], ['Яйцо', 4, 'шт'], ['Сахар', 0.3, 'кг']],
                [['Коржи', 'Испечь медовые коржи.'], ['Сборка', 'Промазать коржи кремом.']],
            ],
            [
                'Пицца',
                'Домашняя пицца «Маргарита» с томатным соусом, моцареллой и базиликом на тонком тесте.',
                40,
                'средне',
                320.0,
                'Вторые блюда',
                [['Мука', 0.4, 'кг'], ['Сыр', 0.2, 'кг'], ['Молоко', 0.1, 'л']],
                [['Тесто', 'Замесить тесто и дать подойти.'], ['Выпечка', 'Выпекать при 220°C 15 минут.']],
            ],
        ];
        foreach (['Суп-лапша', 'Гречка по-купечески', 'Винегрет'] as $i => $title) {
            $recipes[] = [
                $title,
                'Домашний рецепт «' . $title . '»: простой и вкусный, подходит для ежедневного меню.',
                15 + $i * 35,
                ['легко', 'средне', 'сложно'][$i],
                $i % 2 ? 150.0 : 0,
                'Вторые блюда',
                [['Мука', 1, 'кг']],
                [['Приготовление', 'Смешать ингредиенты и приготовить до готовности.']],
            ];
        }
        foreach (
            $recipes
            as $index => [$title, $description, $time, $difficulty, $price, $category, $ingredients, $steps]
        ) {
            $recipe = Recipe::create([
                'title' => $title,
                'description' => $description,
                'cooking_time' => $time,
                'difficulty' => $difficulty,
                'price' => $price,
                'category_id' => Category::where('name', $category)->value('id'),
                'created_at' => now()->subDays(count($recipes) - $index),
            ]);
            $recipe->ingredients()->sync(
                collect($ingredients)
                    ->mapWithKeys(
                        fn($i) => [
                            Ingredient::where('title', $i[0])->value('id') => [
                                'quantity' => $i[1],
                                'unit' => $i[2],
                            ],
                        ],
                    )
                    ->all(),
            );
            foreach ($steps as $position => [$stepTitle, $stepDescription]) {
                $recipe
                    ->steps()
                    ->create(['title' => $stepTitle, 'description' => $stepDescription, 'order' => $position + 1]);
            }
            foreach ([0, 1] as $n) {
                $path = $this->makeOriginal($recipe, $index + $n);
                $recipe->images()->create(['path' => $path, 'thumbnail' => $path, 'is_default' => $n === 0]);
            }
        }
        Recipe::where('title', 'Пицца')->first()?->delete();
    }
    private function makeOriginal(Recipe $recipe, int $seed): string
    {
        $relative = 'recipes/' . $recipe->getKey() . '/original_' . Str::lower(Str::random(10)) . '.jpg';
        $image = imagecreatetruecolor(800, 600);
        imagefilledrectangle(
            $image,
            0,
            0,
            799,
            599,
            imagecolorallocate($image, (($seed * 37) % 200) + 30, (($seed * 53) % 200) + 30, (($seed * 71) % 200) + 30),
        );
        Storage::disk('public')->makeDirectory(dirname($relative));
        imagejpeg($image, Storage::disk('public')->path($relative), 85);
        imagedestroy($image);
        return $relative;
    }
}
````


Проверка: `php artisan migrate:fresh --seed`; в БД 8 рецептов, у каждого 2 изображения, один `deleted_at` не null.

## 4. Админка: маршруты, контроллер, шаблоны (70 минут)

### 4.1. Маршруты

**Куда:** `module-b/routes/web.php`  
**Когда:** после моделей/сидера, перед контроллером.

<!-- file: module-b/routes/web.php -->
````php
<?php

use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;
Route::get('/', fn() => redirect()->route('admin.recipes.index'));
Route::prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::view('login', 'login')->middleware('guest')->name('login');
        Route::post('login', [AdminController::class, 'login'])
            ->middleware('guest')
            ->name('login.attempt');
        Route::post('logout', [AdminController::class, 'logout'])->name('logout');
        Route::redirect('/', '/admin/recipes')->middleware('auth');
        Route::patch('recipes/{recipe}/restore', [AdminController::class, 'restore'])
            ->middleware('auth')
            ->name('recipes.restore');
        Route::delete('recipes/{recipe}/force-delete', [AdminController::class, 'forceDelete'])
            ->middleware('auth')
            ->name('recipes.force-delete');
        Route::resource('recipes', AdminController::class)
            ->except(['show'])
            ->middleware('auth');
    });
````


### 4.2. Привязка soft-deleted рецептов и пагинация

**Куда:** `module-b/app/Providers/AppServiceProvider.php`  
**Когда:** вместе с админкой, до проверки restore/force-delete.

<!-- file: module-b/app/Providers/AppServiceProvider.php -->
````php
<?php

namespace App\Providers;

class AppServiceProvider extends \Illuminate\Support\ServiceProvider
{
    public function boot(): void
    {
        \Illuminate\Pagination\Paginator::useBootstrapFive();
        \Illuminate\Auth\Middleware\Authenticate::redirectUsing(fn() => route('admin.login'));
        \Illuminate\Support\Facades\Route::bind(
            'recipe',
            fn($value) => \App\Models\Recipe::withTrashed()->findOrFail($value),
        );
    }
}
````


### 4.3. Контроллер админки

**Куда:** `module-b/app/Http/Controllers/AdminController.php`  
**Когда:** после маршрутов и моделей.  
**Что закрывает:** вход, CRUD, фильтры, сортировки, пагинацию, изображения, водяные знаки, soft delete.

В файле методы идут в порядке: `login` → `logout` → `index/create/store` → `edit/update` → `destroy/restore/forceDelete` → `listData` → `validateRecipe` → `syncIngredients/syncSteps` → `storeImages/storeImage` → `makeThumb/regenerateThumbs`. Не переставляй: так проще проверять по ТЗ.

<!-- file: module-b/app/Http/Controllers/AdminController.php -->
````php
<?php

namespace App\Http\Controllers;

class AdminController extends \Illuminate\Routing\Controller
{
    private const SORTS = [
        'newest_desc' => ['created_at', 'desc'],
        'newest_asc' => ['created_at', 'asc'],
        'time_asc' => ['cooking_time', 'asc'],
        'time_desc' => ['cooking_time', 'desc'],
    ];
    private const COLUMNS = ['title', 'description', 'cooking_time', 'difficulty', 'price', 'category_id'];
    public function login(\Illuminate\Http\Request $request): \Illuminate\Http\RedirectResponse
    {
        $request->validate(
            ['email' => ['required', 'email'], 'password' => ['required']],
            [
                'email.required' => 'Введите e-mail.',
                'email.email' => 'Некорректный e-mail.',
                'password.required' => 'Введите пароль.',
            ],
        );
        if (
            !\Illuminate\Support\Facades\Auth::attempt(
                $request->only('email', 'password'),
                $request->boolean('remember'),
            ) ||
            \Illuminate\Support\Facades\Auth::user()->role !== 'admin'
        ) {
            \Illuminate\Support\Facades\Auth::logout();
            return back()->withInput($request->only('email'))->with('auth_error', 'Неправильный логин или пароль');
        }
        $request->session()->regenerate();
        return redirect()->route('admin.recipes.index')->with('success', 'Вы вошли как администратор.');
    }
    public function logout(\Illuminate\Http\Request $request): \Illuminate\Http\RedirectResponse
    {
        \Illuminate\Support\Facades\Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('admin.login');
    }
    public function index(\Illuminate\Http\Request $request): \Illuminate\View\View
    {
        return view('recipes', $this->listData($request, null));
    }
    public function create(\Illuminate\Http\Request $request): \Illuminate\View\View
    {
        return view('recipes', $this->listData($request, new \App\Models\Recipe()));
    }
    public function store(\Illuminate\Http\Request $request): \Illuminate\Http\RedirectResponse
    {
        $data = $this->validateRecipe($request, null);
        $recipe = \App\Models\Recipe::create(
            array_intersect_key($data, array_flip(self::COLUMNS)) + ['user_id' => $request->user()->id],
        );
        $this->syncIngredients($recipe, (array) $request->input('ingredients', []));
        $this->syncSteps($recipe, (array) $request->input('steps', []));
        $this->storeImages($recipe, (array) $request->file('images', []), $request->input('default_image'), []);
        return redirect()->route('admin.recipes.index')->with('success', 'Рецепт успешно создан.');
    }
    public function edit(\Illuminate\Http\Request $request, \App\Models\Recipe $recipe): \Illuminate\View\View
    {
        return view('recipes', $this->listData($request, $recipe->load(['images', 'ingredients', 'steps'])));
    }
    public function update(
        \Illuminate\Http\Request $request,
        \App\Models\Recipe $recipe,
    ): \Illuminate\Http\RedirectResponse {
        $titleChanged = $recipe->title !== (string) $request->input('title');
        $data = $this->validateRecipe($request, $recipe);
        $recipe->update(array_intersect_key($data, array_flip(self::COLUMNS)));
        $this->syncIngredients($recipe, (array) $request->input('ingredients', []));
        $this->syncSteps($recipe, (array) $request->input('steps', []));
        $this->storeImages(
            $recipe,
            (array) $request->file('images', []),
            $request->input('default_image'),
            (array) $request->input('delete_images', []),
        );
        if ($titleChanged) {
            $this->regenerateThumbs($recipe->load('images'));
        }
        return redirect()->route('admin.recipes.index')->with('success', 'Рецепт успешно обновлён.');
    }
    public function destroy(\App\Models\Recipe $recipe): \Illuminate\Http\RedirectResponse
    {
        $recipe->delete();
        return redirect()->route('admin.recipes.index')->with('success', 'Рецепт помечен на удаление.');
    }
    public function restore(\App\Models\Recipe $recipe): \Illuminate\Http\RedirectResponse
    {
        $recipe->restore();
        return redirect()->route('admin.recipes.index')->with('success', 'Рецепт восстановлен.');
    }
    public function forceDelete(\App\Models\Recipe $recipe): \Illuminate\Http\RedirectResponse
    {
        \Illuminate\Support\Facades\Storage::disk('public')->deleteDirectory('recipes/' . $recipe->getKey());
        $recipe->forceDelete();
        return redirect()->route('admin.recipes.index')->with('success', 'Рецепт удалён окончательно.');
    }
    private function listData(\Illuminate\Http\Request $request, ?\App\Models\Recipe $form): array
    {
        $filters = array_merge(
            ['difficulty' => null, 'time_range' => null, 'category_id' => null, 'price' => null],
            $request->only(['difficulty', 'time_range', 'category_id', 'price']),
        );
        $sort = (string) $request->input('sort', 'newest_desc');
        [$column, $direction] = self::SORTS[$sort] ?? self::SORTS['newest_desc'];
        $recipes = \App\Models\Recipe::withTrashed()
            ->with(['category', 'images'])
            ->when($filters['difficulty'], fn($q, $v) => $q->where('difficulty', $v))
            ->when($filters['category_id'], fn($q, $v) => $q->where('category_id', $v))
            ->when($filters['time_range'] === 'up_to_15', fn($q) => $q->where('cooking_time', '<=', 15))
            ->when($filters['time_range'] === 'from_60_to_120', fn($q) => $q->whereBetween('cooking_time', [60, 120]))
            ->when($filters['time_range'] === 'over_120', fn($q) => $q->where('cooking_time', '>', 120))
            ->when(
                is_numeric($filters['price']) && (float) $filters['price'] > 0,
                fn($q) => $q->where('price', '<=', (float) $filters['price']),
            )
            ->orderBy($column, $direction)
            ->paginate(5)
            ->withQueryString();
        return [
            'recipes' => $recipes,
            'filters' => $filters,
            'sort' => $sort,
            'form' => $form,
            'categories' => \App\Models\Category::orderBy('name')->get(),
            'ingredients' => \App\Models\Ingredient::orderBy('title')->get(),
            'units' => \App\Models\Ingredient::UNITS,
        ];
    }
    private function validateRecipe(\Illuminate\Http\Request $request, ?\App\Models\Recipe $recipe): array
    {
        $request->merge([
            'ingredients' => array_values(
                array_filter((array) $request->input('ingredients', []), fn($r) => filled($r['ingredient_id'] ?? null)),
            ),
            'steps' => array_values(
                array_filter(
                    (array) $request->input('steps', []),
                    fn($r) => filled($r['title'] ?? null) || filled($r['description'] ?? null),
                ),
            ),
            'price' => $request->input('price') === '' ? 0 : $request->input('price'),
        ]);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:20'],
            'description' => ['required', 'string', 'min:50', 'max:250'],
            'cooking_time' => ['required', 'integer', 'min:1'],
            'difficulty' => ['required', \Illuminate\Validation\Rule::in(\App\Models\Recipe::DIFFICULTIES)],
            'price' => [
                'nullable',
                'numeric',
                'min:0',
                fn($a, $v, $fail) => (float) $v > 0 && (float) $v <= 100
                    ? $fail('Цена должна быть 0 (бесплатно) либо больше 100.')
                    : null,
            ],
            'category_id' => ['required', 'exists:categories,id'],
            'ingredients' => ['required', 'array', 'min:1'],
            'ingredients.*.ingredient_id' => ['required', 'exists:ingredients,id'],
            'ingredients.*.quantity' => ['required', 'numeric', 'min:0.01'],
            'ingredients.*.unit' => ['required', \Illuminate\Validation\Rule::in(\App\Models\Ingredient::UNITS)],
            'steps' => ['required', 'array', 'min:1'],
            'steps.*.title' => ['required', 'string', 'max:40'],
            'steps.*.description' => ['required', 'string', 'max:255'],
            'images' => $recipe === null ? ['required', 'array', 'min:2'] : ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=500,min_height=500'],
        ]);
        $remaining =
            $recipe === null
                ? 0
                : $recipe
                    ->images()
                    ->whereNotIn('id', array_map('intval', (array) $request->input('delete_images', [])))
                    ->count();
        if ($remaining + count(array_filter((array) $request->file('images', []))) < 2) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'images' => 'У рецепта должно остаться хотя бы два изображения.',
            ]);
        }
        return $data;
    }
    private function syncIngredients(\App\Models\Recipe $recipe, array $rows): void
    {
        $sync = [];
        foreach ($rows as $row) {
            if (!empty($row['ingredient_id'])) {
                $sync[(int) $row['ingredient_id']] = [
                    'quantity' => $row['quantity'] ?? 1,
                    'unit' => $row['unit'] ?? 'шт',
                ];
            }
        }
        $recipe->ingredients()->sync($sync);
    }
    private function syncSteps(\App\Models\Recipe $recipe, array $rows): void
    {
        $recipe->steps()->delete();
        foreach (array_values($rows) as $position => $row) {
            $recipe
                ->steps()
                ->create(['title' => $row['title'], 'description' => $row['description'], 'order' => $position + 1]);
        }
    }
    private function storeImages(\App\Models\Recipe $recipe, array $files, ?string $defaultKey, array $deleteIds): void
    {
        foreach ($recipe->images()->whereIn('id', array_map('intval', $deleteIds))->get() as $image) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete([$image->path, $image->thumbnail]);
            $image->delete();
        }
        $created = [];
        foreach (array_values(array_filter($files)) as $index => $file) {
            $created[$index] = $this->storeImage($recipe, $file);
        }
        $recipe->load('images');
        $key = (string) $defaultKey;
        $selected = str_starts_with($key, 'existing_')
            ? $recipe->images->firstWhere('id', (int) substr($key, 9))
            : (str_starts_with($key, 'new_')
                ? $created[(int) substr($key, 4)] ?? null
                : null);
        $selected ??= $recipe->images->first();
        $recipe->images()->update(['is_default' => false]);
        $recipe
            ->images()
            ->whereKey($selected?->getKey())
            ->update(['is_default' => true]);
    }
    private function storeImage(
        \App\Models\Recipe $recipe,
        \Illuminate\Http\UploadedFile $file,
    ): \App\Models\RecipeImage {
        $dir = 'recipes/' . $recipe->getKey();
        $name =
            'original_' .
            \Illuminate\Support\Str::lower(\Illuminate\Support\Str::random(10)) .
            '.' .
            strtolower($file->getClientOriginalExtension() ?: 'jpg');
        \Illuminate\Support\Facades\Storage::disk('public')->putFileAs($dir, $file, $name);
        return $recipe->images()->create([
            'path' => $dir . '/' . $name,
            'thumbnail' => $this->makeThumb($dir . '/' . $name, $recipe->title),
            'is_default' => false,
        ]);
    }
    private function makeThumb(string $original, string $title): string
    {
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        $src = match (strtolower(pathinfo($original, PATHINFO_EXTENSION))) {
            'png' => imagecreatefrompng($disk->path($original)),
            'webp' => imagecreatefromwebp($disk->path($original)),
            default => imagecreatefromjpeg($disk->path($original)),
        };
        [$sw, $sh] = [imagesx($src), imagesy($src)];
        $scale = min(350 / $sw, 200 / $sh);
        [$tw, $th] = [max(1, (int) round($sw * $scale)), max(1, (int) round($sh * $scale))];
        $canvas = imagecreatetruecolor(350, 200);
        imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
        imagecopyresampled($canvas, $src, intdiv(350 - $tw, 2), intdiv(200 - $th, 2), 0, 0, $tw, $th, $sw, $sh);
        imagedestroy($src);
        $font = resource_path('fonts/arial.ttf');
        $box = imagettfbbox(14, 0, $font, $title);
        [$bw, $bh] = [abs($box[2] - $box[0]), abs($box[7] - $box[1])];
        imagefilledrectangle($canvas, 338 - $bw, 190 - $bh, 349, 199, imagecolorallocatealpha($canvas, 0, 0, 0, 55));
        imagettftext($canvas, 14, 0, 342 - $bw, 194, imagecolorallocate($canvas, 255, 255, 255), $font, $title);
        $thumb =
            dirname($original) .
            '/thumb_350x200_' .
            \Illuminate\Support\Str::lower(\Illuminate\Support\Str::random(10)) .
            '.webp';
        imagewebp($canvas, $disk->path($thumb), 85);
        imagedestroy($canvas);
        return $thumb;
    }
    private function regenerateThumbs(\App\Models\Recipe $recipe): void
    {
        foreach ($recipe->images as $image) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($image->thumbnail);
            $image->update(['thumbnail' => $this->makeThumb($image->path, $recipe->title)]);
        }
    }
}
````


**Ловушка, которая реально всплыла при проверке:** `$request->only([...])` возвращает только **присутствующие** ключи. На первом заходе в `/admin/recipes` без query-строки `$filters['difficulty']` даёт `Undefined array key` и 500. Поэтому фильтры собираются через `array_merge` с `null`-дефолтами. Не заменяй это обратно на голый `only()`.

### 4.4. Layout

**Куда:** `module-b/resources/views/layout.blade.php`

<!-- file: module-b/resources/views/layout.blade.php -->
````blade
<!doctype html>
<html lang="ru">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'Админ-панель') — Кухни мира</title>
    <link rel="stylesheet" href="{{ asset('vendor/bootstrap/bootstrap.min.css') }}">
</head>

<body>
    <header class="bg-dark text-white d-flex justify-content-between align-items-center px-4 py-2">
        <a href="{{ route('admin.recipes.index') }}" class="text-white text-decoration-none fw-bold">Кухни мира</a>
        <span class="d-flex align-items-center gap-3"><span
                class="text-white-50 small">{{ auth()->user()?->email }}</span>
            <form method="POST" action="{{ route('admin.logout') }}" class="m-0">@csrf<button type="submit"
                    class="btn btn-sm btn-outline-light">Выйти</button></form>
        </span>
    </header>
    <main class="container-fluid p-4">
        @if (session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        @if ($errors->any())
            <div class="alert alert-danger"><strong>Проверьте правильность заполнения формы:</strong>
                <ul class="mb-0">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif
        @yield('content')
    </main>
    <script src="{{ asset('vendor/bootstrap/bootstrap.bundle.min.js') }}"></script>
</body>

</html>
````


### 4.5. Экран входа

**Куда:** `module-b/resources/views/login.blade.php`

<!-- file: module-b/resources/views/login.blade.php -->
````blade
<!doctype html>
<html lang="ru">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Вход в админ-панель — Кухни мира</title>
    <link rel="stylesheet" href="{{ asset('vendor/bootstrap/bootstrap.min.css') }}">
</head>

<body class="bg-body">
    <div class="d-flex align-items-center justify-content-center min-vh-100">
        <div class="card shadow" style="width:400px">
            <div class="card-body p-4">
                <h4 class="text-center mb-1">Кухни мира</h4>
                <p class="text-center text-muted mb-4">Вход в админ-панель</p>
                <form method="POST" action="{{ route('admin.login.attempt') }}" novalidate>
                    @csrf
                    <div class="mb-3"><label for="email" class="form-label">E-mail</label><input type="email"
                            name="email" id="email" value="{{ old('email') }}"
                            class="form-control @error('email') is-invalid @enderror" autofocus>
                        @error('email')
                            <div class="invalid-feedback">{{ $message }}</div>
                        @enderror
                    </div>
                    <div class="mb-3"><label for="password" class="form-label">Пароль</label><input type="password"
                            name="password" id="password" class="form-control @error('password') is-invalid @enderror">
                        @error('password')
                            <div class="invalid-feedback">{{ $message }}</div>
                        @enderror
                    </div>
                    <div class="form-check mb-3"><input type="checkbox" name="remember" id="remember" value="1"
                            class="form-check-input"><label for="remember" class="form-check-label">Запомнить
                            меня</label></div>
                    <button type="submit" class="btn btn-primary w-100">Войти</button>
                    @if (session('auth_error'))
                        <div class="alert alert-danger py-2 mt-3 mb-0">{{ session('auth_error') }}</div>
                    @endif
                </form>
            </div>
        </div>
    </div>
    <script src="{{ asset('vendor/bootstrap/bootstrap.bundle.min.js') }}"></script>
</body>

</html>
````


### 4.6. Список и форма рецепта

**Куда:** `module-b/resources/views/recipes.blade.php`

<!-- file: module-b/resources/views/recipes.blade.php -->
````blade
@extends('layout')
@section('title', $form ? ($form->exists ? 'Редактирование рецепта' : 'Новый рецепт') : 'Рецепты')
@section('content')
    @if ($form)
        @php
            $ingredientRows = old(
                'ingredients',
                $form->exists
                    ? $form->ingredients
                        ->map(
                            fn($i) => [
                                'ingredient_id' => $i->id,
                                'quantity' => $i->pivot->quantity,
                                'unit' => $i->pivot->unit,
                            ],
                        )
                        ->all()
                    : [],
            );
            $stepRows = old(
                'steps',
                $form->exists
                    ? $form->steps->map(fn($s) => ['title' => $s->title, 'description' => $s->description])->all()
                    : [],
            );
            $ingredientRows = array_pad($ingredientRows, 3, ['ingredient_id' => '', 'quantity' => '', 'unit' => 'шт']);
            $stepRows = array_pad($stepRows, 3, ['title' => '', 'description' => '']);
            $def = $form->exists ? $form->images->firstWhere('is_default', true) : null;
            $defaultKey = old('default_image', $def ? 'existing_' . $def->id : 'new_0');
            $existingImages = $form->exists ? $form->images : collect();
        @endphp
        <h5 class="mb-3">{{ $form->exists ? 'Редактирование рецепта' : 'Новый рецепт' }}</h5>
        <form method="POST" enctype="multipart/form-data"
            action="{{ $form->exists ? route('admin.recipes.update', $form) : route('admin.recipes.store') }}">
            @csrf
            @if ($form->exists)
                @method('PUT')
            @endif
            <div class="mb-3"><label class="form-label" for="title">Название рецепта * (до 20 символов)</label><input
                    type="text" name="title" id="title" maxlength="20" value="{{ old('title', $form->title) }}"
                    class="form-control @error('title') is-invalid @enderror">
                @error('title')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="row g-2">
                <div class="col-md-6 mb-2"><label class="form-label" for="cooking_time">Время, мин *</label><input
                        type="number" name="cooking_time" id="cooking_time" min="1"
                        value="{{ old('cooking_time', $form->cooking_time) }}"
                        class="form-control @error('cooking_time') is-invalid @enderror">
                    @error('cooking_time')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
                <div class="col-md-6 mb-2"><label class="form-label" for="price">Цена, ₽ (0 или &gt; 100)</label><input
                        type="number" name="price" id="price" min="0" step="0.01"
                        value="{{ old('price', $form->price) }}" class="form-control @error('price') is-invalid @enderror">
                    @error('price')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
            </div>
            <div class="mb-3"><label class="form-label" for="description">Описание * (50–250 символов)</label>
                <textarea name="description" id="description" rows="3" maxlength="250"
                    class="form-control @error('description') is-invalid @enderror">{{ old('description', $form->description) }}</textarea>
                @error('description')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="row g-2">
                <div class="col-md-6 mb-2"><label class="form-label" for="difficulty">Сложность *</label><select
                        name="difficulty" id="difficulty" class="form-select @error('difficulty') is-invalid @enderror">
                        <option value="">— выберите —</option>
                        @foreach (\App\Models\Recipe::DIFFICULTIES as $difficulty)
                            <option value="{{ $difficulty }}" @selected(old('difficulty', $form->difficulty) === $difficulty)>{{ $difficulty }}</option>
                        @endforeach
                    </select>
                    @error('difficulty')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
                <div class="col-md-6 mb-2"><label class="form-label" for="category_id">Категория *</label><select
                        name="category_id" id="category_id" class="form-select @error('category_id') is-invalid @enderror">
                        <option value="">— выберите —</option>
                        @foreach ($categories as $category)
                            <option value="{{ $category->id }}" @selected((string) old('category_id', $form->category_id) === (string) $category->id)>{{ $category->name }}
                            </option>
                        @endforeach
                    </select>
                    @error('category_id')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
            </div>
            <h6 class="mt-3">Ингредиенты * (минимум 1)</h6>
            @foreach ($ingredientRows as $index => $row)
                <div class="input-group mb-2"><select name="ingredients[{{ $index }}][ingredient_id]"
                        class="form-select @error("ingredients.$index.ingredient_id") is-invalid @enderror">
                        <option value="">— выберите ингредиент —</option>
                        @foreach ($ingredients as $ingredient)
                            <option value="{{ $ingredient->id }}" @selected((string) ($row['ingredient_id'] ?? '') === (string) $ingredient->id)>{{ $ingredient->title }}
                                ({{ $ingredient->unit }})</option>
                        @endforeach
                    </select>
                    <input type="number" step="0.01" min="0.01" placeholder="Количество"
                        name="ingredients[{{ $index }}][quantity]" value="{{ $row['quantity'] ?? '' }}"
                        class="form-control @error("ingredients.$index.quantity") is-invalid @enderror"><select
                        name="ingredients[{{ $index }}][unit]" class="form-select">
                        @foreach ($units as $unit)
                            <option value="{{ $unit }}" @selected(($row['unit'] ?? 'шт') === $unit)>{{ $unit }}</option>
                        @endforeach
                    </select>
                </div>
            @endforeach
            <h6 class="mt-3">Шаги приготовления * (минимум 1)</h6>
            @foreach ($stepRows as $index => $row)
                <div class="input-group mb-2"><input type="text" name="steps[{{ $index }}][title]" maxlength="40"
                        placeholder="Название шага" value="{{ $row['title'] ?? '' }}"
                        class="form-control @error("steps.$index.title") is-invalid @enderror"><input type="text"
                        name="steps[{{ $index }}][description]" maxlength="255" placeholder="Описание шага"
                        value="{{ $row['description'] ?? '' }}"
                        class="form-control @error("steps.$index.description") is-invalid @enderror"></div>
            @endforeach
            <h6 class="mt-3">Изображения {{ $form->exists ? '' : '*' }} — 2+, ≤2 Мб, 500×500+, jpg/png/webp</h6>
            <input type="file" name="images[]" multiple accept="image/jpeg,image/png,image/webp"
                class="form-control @error('images') is-invalid @enderror">
            @error('images')
                <div class="invalid-feedback">{{ $message }}</div>
            @enderror
            @foreach ($existingImages as $image)
                <div class="form-check"><input type="radio" name="default_image" id="existing-{{ $image->id }}"
                        value="existing_{{ $image->id }}" class="form-check-input" @checked($defaultKey === 'existing_' . $image->id)><label
                        class="form-check-label" for="existing-{{ $image->id }}">Главное: <img
                            src="{{ '/storage/' . $image->thumbnail }}" alt="" style="height:40px"></label><input
                        type="checkbox" name="delete_images[]" id="delete-{{ $image->id }}"
                        value="{{ $image->id }}" class="form-check-input"><label class="form-check-label text-danger"
                        for="delete-{{ $image->id }}">Удалить это изображение</label></div>
            @endforeach
            @for ($i = 0; $i < 4; $i++)
                <div class="form-check form-check-inline"><input type="radio" name="default_image"
                        id="new-{{ $i }}" value="new_{{ $i }}" class="form-check-input"
                        @checked($defaultKey === 'new_' . $i)><label class="form-check-label" for="new-{{ $i }}">Новое
                        №{{ $i + 1 }}</label></div>
            @endfor
            <div class="mt-3 d-flex gap-2"><button type="submit"
                    class="btn btn-primary">{{ $form->exists ? 'Сохранить изменения' : 'Создать рецепт' }}</button><a
                    href="{{ route('admin.recipes.index') }}" class="btn btn-outline-secondary">Отмена</a></div>
        </form>
    @endif
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="mb-0">Список рецептов (включая помеченные на удаление)</h5><a
            href="{{ route('admin.recipes.create') }}" class="btn btn-primary">Добавить рецепт</a>
    </div>
    <form method="GET" action="{{ route('admin.recipes.index') }}" class="row g-2 align-items-end mb-3">
        <div class="col-md-2"><label class="form-label" for="f-difficulty">Сложность</label><select name="difficulty"
                id="f-difficulty" class="form-select">
                <option value="">Все</option>
                @foreach (\App\Models\Recipe::DIFFICULTIES as $difficulty)
                    <option value="{{ $difficulty }}" @selected($filters['difficulty'] === $difficulty)>{{ $difficulty }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-md-2"><label class="form-label" for="time_range">Время</label><select name="time_range"
                id="time_range" class="form-select">
                <option value="">Любое</option>
                <option value="up_to_15" @selected($filters['time_range'] === 'up_to_15')>до 15 мин</option>
                <option value="from_60_to_120" @selected($filters['time_range'] === 'from_60_to_120')>60–120 мин</option>
                <option value="over_120" @selected($filters['time_range'] === 'over_120')>свыше 120 мин</option>
            </select></div>
        <div class="col-md-2"><label class="form-label" for="f-category">Категория</label><select name="category_id"
                id="f-category" class="form-select">
                <option value="">Все</option>
                @foreach ($categories as $category)
                    <option value="{{ $category->id }}" @selected((string) $filters['category_id'] === (string) $category->id)>{{ $category->name }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-md-2"><label class="form-label" for="f-price">Цена (0 — без ограничений)</label><input
                type="number" name="price" id="f-price" min="0" step="0.01"
                value="{{ $filters['price'] }}" class="form-control" placeholder="0"></div>
        <div class="col-md-2"><label class="form-label" for="sort">Сортировка</label><select name="sort"
                id="sort" class="form-select">
                <option value="newest_desc" @selected($sort === 'newest_desc')>По новизне 🔽</option>
                <option value="newest_asc" @selected($sort === 'newest_asc')>По новизне 🔼</option>
                <option value="time_asc" @selected($sort === 'time_asc')>По времени 🔼</option>
                <option value="time_desc" @selected($sort === 'time_desc')>По времени 🔽</option>
            </select></div>
        <div class="col-md-2 d-flex gap-2"><button type="submit" class="btn btn-primary w-100">Применить</button><a
                href="{{ route('admin.recipes.index') }}" class="btn btn-outline-secondary">Сброс</a></div>
    </form>
    <table class="table table-hover">
        <thead>
            <tr>
                <th>Изображение</th>
                <th>Название</th>
                <th>Время</th>
                <th>Цена</th>
                <th>Сложность</th>
                <th>Категория</th>
                <th class="text-end">Действия</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($recipes as $recipe)
                <tr class="{{ $recipe->trashed() ? 'table-warning' : '' }}">
                    <td>
                        @if ($recipe->default_image_url)
                            <img src="{{ $recipe->default_image_url }}" alt="{{ $recipe->title }}"
                            style="height:40px">@else<span class="text-muted small">нет</span>
                        @endif
                    </td>
                    <td>{{ $recipe->title }} @if ($recipe->trashed())
                            <span class="badge text-bg-warning">Помечен на удаление</span>
                        @endif
                    </td>
                    <td>{{ $recipe->formatted_time }}</td>
                    <td>{{ $recipe->price > 0 ? number_format((float) $recipe->price, 2, ',', ' ') . ' ₽' : 'Бесплатно' }}
                    </td>
                    <td>{{ $recipe->difficulty }}</td>
                    <td>{{ $recipe->category?->name }}</td>
                    <td class="text-end text-nowrap">
                        @if ($recipe->trashed())
                            <form action="{{ route('admin.recipes.restore', $recipe) }}" method="POST"
                                class="d-inline">@csrf @method('PATCH')<button type="submit"
                                    class="btn btn-sm btn-success">Восстановить</button></form>
                            <form action="{{ route('admin.recipes.force-delete', $recipe) }}" method="POST"
                                class="d-inline"
                                onsubmit="return confirm('Удалить окончательно? Все файлы будут удалены.');">@csrf
                                @method('DELETE')<button type="submit" class="btn btn-sm btn-danger">Удалить
                                    окончательно</button></form>
                        @else
                            <a href="{{ route('admin.recipes.edit', $recipe) }}"
                                class="btn btn-sm btn-primary">Редактировать</a>
                            <form action="{{ route('admin.recipes.destroy', $recipe) }}" method="POST" class="d-inline"
                                onsubmit="return confirm('Пометить рецепт на удаление?');">@csrf @method('DELETE')<button
                                    type="submit" class="btn btn-sm btn-outline-danger">Удалить</button></form>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="text-center text-muted py-4">Рецепты не найдены.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
    <div class="mt-3">{{ $recipes->links() }}</div>
@endsection
````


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

<!-- file: module-b/bootstrap/app.php -->
````php
<?php

use App\Http\Middleware\EnsureUserHasUserRole;

return \Illuminate\Foundation\Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
        apiPrefix: 'recipe-api',
    )
    ->withMiddleware(fn($middleware) => $middleware->alias(['user' => EnsureUserHasUserRole::class]))
    ->withExceptions(function ($exceptions) {
        $exceptions->shouldRenderJsonWhen(
            fn(\Illuminate\Http\Request $request) => $request->is('recipe-api/*') || $request->expectsJson(),
        );
        $exceptions->render(
            fn(\Illuminate\Auth\AuthenticationException $e, \Illuminate\Http\Request $request) => $request->is(
                'recipe-api/*',
            )
                ? response()->json(['message' => 'Unauthenticated'], 401)
                : null,
        );
        $exceptions->render(
            fn(\Illuminate\Validation\ValidationException $e, \Illuminate\Http\Request $request) => $request->is(
                'recipe-api/*',
            )
                ? response()->json(['message' => 'Invalid fields', 'errors' => $e->errors()], 422)
                : null,
        );
    })
    ->create();
````


### 5.2. Middleware роли

**Куда:** `module-b/app/Http/Middleware/EnsureUserHasUserRole.php`

<!-- file: module-b/app/Http/Middleware/EnsureUserHasUserRole.php -->
````php
<?php

namespace App\Http\Middleware;
class EnsureUserHasUserRole
{
    public function handle(
        \Illuminate\Http\Request $request,
        \Closure $next,
    ): \Symfony\Component\HttpFoundation\Response {
        if ($request->user() !== null && !$request->user()->isRegularUser()) {
            return response()->json(['message' => 'Forbidden for you'], 403);
        }
        return $next($request);
    }
}
````


### 5.3. Маршруты API

**Куда:** `module-b/routes/api.php`

<!-- file: module-b/routes/api.php -->
````php
<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;
Route::post('/register', [ApiController::class, 'register']);
Route::post('/auth', [ApiController::class, 'login']);
Route::post('/webhook', [ApiController::class, 'webhook'])->name('api.webhook');
Route::middleware(['auth:sanctum', 'user'])->group(function () {
    Route::get('/recipes', [ApiController::class, 'recipes']);
    Route::get('/recipes/{id}', [ApiController::class, 'recipe']);
    Route::post('/favorites', [ApiController::class, 'favoriteStore']);
    Route::get('/favorites', [ApiController::class, 'favoriteIndex']);
    Route::delete('/favorites/{recipeId}', [ApiController::class, 'favoriteDestroy']);
    Route::post('/purchase', [ApiController::class, 'purchaseStore']);
    Route::get('/purchases', [ApiController::class, 'purchases']);
    Route::get('/purchase/{id}', [ApiController::class, 'purchaseShow']);
});
````


### 5.4. Контроллер API

**Куда:** `module-b/app/Http/Controllers/ApiController.php`  
**Когда:** после маршрутов.  
**Что закрывает:** register/auth, список/карточку, избранное, покупку, webhook.

Порядок методов: `register` → `login` → `webhook` → `recipes` → `recipe` → `favoriteStore/Index/Destroy` → `purchaseStore` → `purchases` → `purchaseShow` → `listRecipe/detailRecipe` → `findPurchase/orderNumber/paymentError`. `steps/complete` и `progress` сознательно отсутствуют.

<!-- file: module-b/app/Http/Controllers/ApiController.php -->
````php
<?php

namespace App\Http\Controllers;

class ApiController extends \Illuminate\Routing\Controller
{
    private const SORTS = [
        'newest_desc' => ['created_at', 'desc'],
        'newest_asc' => ['created_at', 'asc'],
        'time_asc' => ['cooking_time', 'asc'],
        'time_desc' => ['cooking_time', 'desc'],
    ];
    private const PASSWORDS = [
        '/^[A-Za-z0-9#_\-$.]+$/' => 'The password may contain only latin letters, digits and special characters',
        '/[a-z]/' => 'The password must contain at least one lowercase letter',
        '/[A-Z]/' => 'The password must contain at least one uppercase letter',
        '/[#_\-$.]/' => 'The password must contain at least one special character (# _ - $ .)',
    ];

    public function register(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate(
            [
                'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
                'password' => [
                    'required',
                    'string',
                    'min:5',
                    function ($attribute, $value, $fail) {
                        foreach (self::PASSWORDS as $pattern => $message) {
                            if (!preg_match($pattern, (string) $value)) {
                                $fail($message);
                            }
                        }
                    },
                ],
            ],
            [
                'email.required' => 'The email field is required',
                'email.email' => 'The email must be a valid email address',
                'email.unique' => 'The email has already been taken',
                'password.required' => 'The password field is required',
                'password.min' => 'The password must be at least 5 characters',
            ],
        );
        \App\Models\User::create([
            'name' => explode('@', (string) $request->input('email'))[0],
            'email' => (string) $request->input('email'),
            'password' => (string) $request->input('password'),
            'role' => 'user',
        ]);
        return response()->json(['success' => true], 201);
    }
    public function login(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate(
            ['email' => ['required', 'string'], 'password' => ['required', 'string']],
            [
                'email.required' => 'The email field is required',
                'password.required' => 'The password field is required',
            ],
        );
        $user = \App\Models\User::where('email', $request->input('email'))->first();
        if (
            $user === null ||
            !\Illuminate\Support\Facades\Hash::check((string) $request->input('password'), $user->password)
        ) {
            return response()->json(
                ['message' => 'Invalid data', 'errors' => ['email' => ['Invalid credentials']]],
                422,
            );
        }
        return response()->json(['token' => $user->createToken('api-token')->plainTextToken], 200);
    }
    public function webhook(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $purchase = $this->findPurchase((string) $request->input('purchase_id', ''));
        if ($purchase === null) {
            return response()->json(['message' => 'Purchase not found'], 404);
        }
        if ($purchase->status === 'paid') {
            return response()->json(['message' => 'Recipe already purchased'], 409);
        }
        if ($purchase->status === 'failed') {
            return $this->paymentError();
        }
        $card = (string) $request->input('card', '');
        if (
            ($card !== '' && $card !== '123456789') ||
            in_array(
                strtolower((string) $request->input('status', '')),
                ['failed', 'error', 'declined', 'cancelled'],
                true,
            )
        ) {
            $purchase->update(['status' => 'failed']);
            return $this->paymentError();
        }
        if ($purchase->expires_at !== null && $purchase->expires_at->isPast()) {
            $purchase->update(['status' => 'expired']);
            return response()->json(['message' => 'Time is left'], 419);
        }
        $purchase->update(['status' => 'paid', 'paid_at' => now(), 'expires_at' => null]);
        return response()->json(['message' => 'Success'], 200);
    }
    public function recipes(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $perPage = max(1, min((int) $request->input('per_page', 5), 100));
        [$column, $direction] =
            self::SORTS[(string) $request->input('sort', 'newest_desc')] ?? self::SORTS['newest_desc'];
        $f = $request->only(['category_id', 'difficulty', 'time_min', 'time_max', 'price_min', 'price_max']);
        $p = \App\Models\Recipe::with(['category', 'images'])
            ->when(!empty($f['category_id']), fn($q) => $q->where('category_id', $f['category_id']))
            ->when(!empty($f['difficulty']), fn($q) => $q->where('difficulty', $f['difficulty']))
            ->when(filled($f['time_min'] ?? null), fn($q) => $q->where('cooking_time', '>=', (int) $f['time_min']))
            ->when(filled($f['time_max'] ?? null), fn($q) => $q->where('cooking_time', '<=', (int) $f['time_max']))
            ->when((float) ($f['price_min'] ?? 0) > 0, fn($q) => $q->where('price', '>=', (float) $f['price_min']))
            ->when((float) ($f['price_max'] ?? 0) > 0, fn($q) => $q->where('price', '<=', (float) $f['price_max']))
            ->orderBy($column, $direction)
            ->paginate($perPage)
            ->appends($request->query());
        $payload = $p->toArray();
        unset($payload['links']);
        $payload['data'] = collect($p->items())->map(fn($r) => $this->listRecipe($r));
        return response()->json($payload, 200);
    }
    public function recipe(int $id): \Illuminate\Http\JsonResponse
    {
        $recipe = \App\Models\Recipe::with(['category', 'images', 'ingredients', 'steps'])->find($id);
        if ($recipe === null) {
            return response()->json(['message' => 'Recipe not found'], 404);
        }
        return response()->json($this->detailRecipe($recipe), 200);
    }
    public function favoriteStore(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate(['recipe_id' => ['required', 'integer']]);
        $recipe = \App\Models\Recipe::find($request->integer('recipe_id'));
        if ($recipe === null) {
            return response()->json(['message' => 'Recipe not found'], 404);
        }
        if (\App\Models\Favorite::where('user_id', $request->user()->id)->where('recipe_id', $recipe->id)->exists()) {
            return response()->json(['message' => 'Recipe already in favorites'], 409);
        }
        \App\Models\Favorite::create(['user_id' => $request->user()->id, 'recipe_id' => $recipe->id]);
        return response()->json(['success' => true, 'message' => 'Recipe added to favorites'], 201);
    }
    public function favoriteIndex(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $recipes = \App\Models\Favorite::where('user_id', $request->user()->id)
            ->whereHas('recipe')
            ->with('recipe.images')
            ->latest()
            ->get()
            ->map(fn($f) => $this->listRecipe($f->recipe) + ['favorited_at' => optional($f->created_at)->toJSON()])
            ->values();
        return response()->json($recipes, 200);
    }
    public function favoriteDestroy(\Illuminate\Http\Request $request, int $recipeId): \Illuminate\Http\JsonResponse
    {
        $favorite = \App\Models\Favorite::where('user_id', $request->user()->id)
            ->where('recipe_id', $recipeId)
            ->first();
        if ($favorite === null) {
            return response()->json(['message' => 'Favorite not found'], 404);
        }
        $favorite->delete();
        return response()->json(['success' => true, 'message' => 'Recipe removed from favorites'], 200);
    }
    public function purchaseStore(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate(['recipe_id' => ['required', 'integer']]);
        $recipe = \App\Models\Recipe::find($request->integer('recipe_id'));
        if ($recipe === null) {
            return response()->json(['message' => 'Recipe not found'], 404);
        }
        if ((float) $recipe->price <= 0) {
            return response()->json(['message' => 'This recipe is free'], 400);
        }
        $purchase = \App\Models\Purchase::create([
            'user_id' => $request->user()->id,
            'recipe_id' => $recipe->id,
            'total_amount' => $recipe->price,
            'status' => 'pending',
            'expires_at' => now()->addMinute(),
            'order_number' => $this->orderNumber(),
        ]);
        return response()->json(
            [
                'purchase_id' => $purchase->id,
                'status' => $purchase->status,
                'payment_link' =>
                    url('pay') .
                    '?order_id=' .
                    $purchase->order_number .
                    '&url=' .
                    urlencode((string) route('api.webhook')),
                'expires_at' => optional($purchase->expires_at)->toJSON(),
            ],
            201,
        );
    }
    public function purchases(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $purchases = \App\Models\Purchase::where('user_id', $request->user()->id)
            ->with('recipe.images')
            ->latest()
            ->get()
            ->map(
                fn($p) => [
                    'id' => $p->id,
                    'recipe' => [
                        'id' => $p->recipe->id,
                        'title' => $p->recipe->title,
                        'price' => (float) $p->recipe->price,
                        'default_image' => $p->recipe->default_image_url,
                    ],
                    'total_amount' => (float) $p->total_amount,
                    'status' => $p->status,
                    'paid_at' => optional($p->paid_at)->toJSON(),
                    'expires_at' => optional($p->expires_at)->toJSON(),
                    'created_at' => optional($p->created_at)->toJSON(),
                ],
            )
            ->values();
        return response()->json($purchases, 200);
    }
    public function purchaseShow(\Illuminate\Http\Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $purchase = \App\Models\Purchase::where('user_id', $request->user()->id)->with('recipe.images')->find($id);
        if ($purchase === null) {
            return response()->json(['message' => 'Purchase not found'], 404);
        }
        $recipe = $purchase->recipe;
        return response()->json(
            [
                'id' => $purchase->id,
                'recipe' => [
                    'id' => $recipe->id,
                    'title' => $recipe->title,
                    'description' => $recipe->description,
                    'price' => (float) $recipe->price,
                    'difficulty' => $recipe->difficulty,
                    'cooking_time' => $recipe->cooking_time,
                    'formatted_time' => $recipe->formatted_time,
                    'steps' => $recipe->steps
                        ->map(
                            fn($s) => [
                                'id' => $s->id,
                                'title' => $s->title,
                                'description' => $s->description,
                                'order' => (int) $s->order,
                                'is_completed' => false,
                                'completed_at' => null,
                            ],
                        )
                        ->values(),
                ],
                'status' => $purchase->status,
                'paid_at' => optional($purchase->paid_at)->toJSON(),
                'created_at' => optional($purchase->created_at)->toJSON(),
            ],
            200,
        );
    }
    private function listRecipe(\App\Models\Recipe $r): array
    {
        return [
            'id' => $r->id,
            'title' => $r->title,
            'description' => $r->description,
            'cooking_time' => $r->cooking_time,
            'difficulty' => $r->difficulty,
            'price' => (float) $r->price,
            'category' => $r->category ? ['id' => $r->category->id, 'name' => $r->category->name] : null,
            'default_image' => $r->default_image_url,
            'formatted_time' => $r->formatted_time,
            'created_at' => optional($r->created_at)->toJSON(),
        ];
    }
    private function detailRecipe(\App\Models\Recipe $r): array
    {
        return $this->listRecipe($r) + [
            'images' => $r->images
                ->map(
                    fn($i) => [
                        'id' => $i->id,
                        'path' => '/storage/' . $i->path,
                        'thumbnail' => '/storage/' . $i->thumbnail,
                        'is_default' => (bool) $i->is_default,
                    ],
                )
                ->values(),
            'ingredients' => $r->ingredients
                ->map(
                    fn($i) => [
                        'id' => $i->id,
                        'title' => $i->title,
                        'pivot' => ['quantity' => (float) $i->pivot->quantity, 'unit' => $i->pivot->unit],
                    ],
                )
                ->values(),
            'steps' => $r->steps
                ->map(
                    fn($s) => [
                        'id' => $s->id,
                        'title' => $s->title,
                        'description' => $s->description,
                        'order' => (int) $s->order,
                    ],
                )
                ->values(),
        ];
    }
    private function findPurchase(string $paymentId): ?\App\Models\Purchase
    {
        $paymentId = strtolower(trim($paymentId));
        $purchase = \App\Models\Purchase::get()->first(fn($p) => md5((string) $p->order_number) === $paymentId);
        return $purchase ?? (ctype_digit($paymentId) ? \App\Models\Purchase::find((int) $paymentId) : null);
    }
    private function orderNumber(): string
    {
        do {
            $number = (string) random_int(100000, 9999999);
        } while (\App\Models\Purchase::where('order_number', $number)->exists());
        return $number;
    }
    private function paymentError(): \Illuminate\Http\JsonResponse
    {
        return response()->json(['message' => 'You cannot purchase an order if a payment error occurs'], 408);
    }
}
````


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
