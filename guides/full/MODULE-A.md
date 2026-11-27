# Модуль А — полный код по шагам

**Время:** 4 часа. **Стек:** HTML + CSS. **Без JS и CSS-фреймворков.**  
Этот файл — не рассказ «как вообще верстать», а последовательность: что открыть, что записать, что проверить по заданию. Код приведён полностью, его можно копировать в указанные файлы.

## 0. Перед первым файлом (10 минут)

1. Прочитать в `spec/task.txt` раздел «Модуль А» и в `spec/criteria.txt` — блок А.
2. Создать папки `module-a/css/` и `module-a/media/`.
3. Скопировать выданные `logo.png`, `colors.png`, шрифты, фото, логотипы партнёров, `media/design/form.png`, `media/design/form/description.txt`.
4. Создать 7 пустых файлов: `index.html`, `login.html`, `register.html`, `profile.html`, `landmark.html`, `admin.html`, `index_dark.html`.
5. `git init`, коммит «Каркас проекта и медиа».

Почему стили идут первым файлом: без базовых переменных, сетки и карточек нельзя собрать главную. Это не «делаем будущие страницы», а фундамент текущей. Правила для будущих страниц просто лежат в том же файле — они ничего не делают, пока нет разметки.

## 1. `css/site.css` — общий стиль

**Куда:** `module-a/css/site.css`  
**Когда:** сразу после папок, до разметки.  
**Что закрывает:** палитра, шрифты, контраст, сетки, карточки, кнопки, формы, бургер, слайдер, тема, сообщения, печать (часть), адаптив.

Создай файл целиком. Секции в нём уже разделены комментариями: переменные, база, шапка, сетки, карточки, формы, слайдер, тема, медиазапросы.

<!-- file: module-a/css/site.css -->
````css
@charset "UTF-8";
/* site.css — минимальная вёрстка «Открой Оренбуржье» (Модуль А). Один файл на весь сайт. */

/* Предоставленный шрифт (media/fonts) */
@font-face {
    font-family: 'Site Sans';
    src: url('../media/fonts/site-sans.ttf') format('truetype');
    font-weight: 400;
    font-display: swap;
}

@font-face {
    font-family: 'Site Serif';
    src: url('../media/fonts/site-serif.ttf') format('truetype');
    font-weight: 700;
    font-display: swap;
}

/* Палитра (media/colors.png). Тёмная тема — переопределением переменных. */
:root {
    --p: #1f6b4a;
    --a: #c8a24b;
    --bg: #f6f3ec;
    --sf: #fff;
    --tx: #1e2a24;
    --mu: #5e6b63;
    --bd: #dfd9cc;
}

html.dark,
html:has(#theme-toggle:checked) {
    --p: #4fb585;
    --a: #e0be6a;
    --bg: #101713;
    --sf: #1a231e;
    --tx: #e7efe9;
    --mu: #9db0a5;
    --bd: #2c3a32;
}

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    font:
        16px/1.6 'Site Sans',
        'Trebuchet MS',
        Verdana,
        sans-serif;
    color: var(--tx);
    background: var(--bg);
}

main {
    flex: 1;
}

img {
    max-width: 100%;
    display: block;
}

a {
    color: var(--p);
}

h1,
h2,
h3 {
    font-family: 'Site Serif', Georgia, 'Times New Roman', serif;
    line-height: 1.2;
}

.wrap {
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 16px;
}

section {
    padding: 36px 0;
}

.mut {
    color: var(--mu);
}

.print-only {
    display: none;
}

/* Шапка, меню, бургер (раскрытие — только CSS) */
header {
    position: sticky;
    top: 0;
    z-index: 9;
    background: var(--sf);
    border-bottom: 1px solid var(--bd);
}

.bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 64px;
    position: relative;
}

#logo {
    width: 170px;
}

#burger {
    display: none;
}

nav ul {
    display: flex;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
}

nav a {
    padding: 8px 10px;
    text-decoration: none;
    font-weight: 700;
    color: var(--tx);
    border-radius: 99px;
}

nav a:hover {
    background: var(--bg);
    color: var(--p);
}

.burger {
    display: none;
    flex-direction: column;
    gap: 5px;
    padding: 10px;
    border: 2px solid var(--bd);
    border-radius: 6px;
    cursor: pointer;
}

.burger span {
    width: 22px;
    height: 2px;
    background: var(--tx);
    display: block;
}

/* Подвал */
footer {
    background: var(--sf);
    border-top: 1px solid var(--bd);
    padding: 24px 0;
}

footer nav a {
    display: block;
    padding: 2px 0;
    color: var(--tx);
}

footer nav a:hover {
    color: var(--p);
}

/* Сетки и карточки */
.grid {
    display: grid;
    gap: 16px;
}

.g4 {
    grid-template-columns: repeat(4, 1fr);
}

.g5 {
    grid-template-columns: repeat(5, 1fr);
}

.cols-side {
    grid-template-columns: 300px 1fr;
}

.cols-2 {
    grid-template-columns: 1fr 1fr;
}

.card {
    background: var(--sf);
    border: 1px solid var(--bd);
    border-radius: 10px;
    overflow: hidden;
}

.card img {
    width: 100%;
    height: 150px;
    object-fit: cover;
}

.card.cover img {
    height: auto;
    max-height: 420px;
}

.card .in,
.card.in {
    padding: 10px;
}

#my-landmarks > .card + .card,
#admin-landmarks-list > .card + .card {
    margin-top: 10px;
}

.comments .card + .card {
    margin-top: 10px;
}

.card h3 {
    margin: 0.2em 0;
    font-size: 1.05rem;
}

.badge {
    display: inline-block;
    background: var(--p);
    color: #fff;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 99px;
}

.stars {
    color: var(--a);
}

.btn {
    display: inline-block;
    background: var(--p);
    color: #fff;
    padding: 10px 18px;
    border-radius: 99px;
    text-decoration: none;
    border: 0;
    font-weight: 700;
    cursor: pointer;
}

.hero {
    padding: 60px 16px;
    background:
        linear-gradient(135deg, rgba(20, 80, 58, 0.9), rgba(16, 23, 19, 0.85)),
        url('../media/img/landmark-mountains.jpg') center/cover;
    color: #fff;
}

.hero h1 {
    color: #fff;
}

.adv {
    background: var(--sf);
    border: 1px solid var(--bd);
    border-radius: 10px;
    padding: 14px;
}

.adv img {
    width: 28px;
    height: 28px;
    filter: brightness(0) saturate(100%) invert(32%) sepia(60%) saturate(600%) hue-rotate(120deg);
}

.partners {
    display: flex;
    gap: 30px;
    flex-wrap: wrap;
    align-items: center;
}

.partners img {
    height: 48px;
    filter: grayscale(1);
    opacity: 0.8;
    animation: float 3.4s ease-in-out infinite;
}

/* Формы */
form .f {
    margin: 0 0 12px;
}

label {
    display: block;
    font-weight: 700;
    margin-bottom: 4px;
}

input,
select,
textarea {
    width: 100%;
    padding: 10px;
    border: 2px solid var(--bd);
    border-radius: 6px;
    background: var(--sf);
    color: var(--tx);
    font: inherit;
}

input[type='checkbox'] {
    width: auto;
}

input:focus,
select:focus,
textarea:focus {
    outline: 0;
    border-color: var(--p);
}

.msg {
    display: none;
    font-size: 13px;
    margin-top: 4px;
}

/* Форма «Предложить исправление» — по макету media/design/form.png */
.correction .card.in {
    padding: 40px;
    border: 2px solid var(--bd);
    border-radius: 12px;
    box-shadow: 0 6px 18px rgba(20, 40, 30, 0.12);
}

.form-head {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    margin-bottom: 20px;
}

.form-head h2 {
    margin: 0 0 2px;
    font-size: 24px;
}

.form-head .mut {
    margin: 0;
    font-size: 13px;
}

.hint {
    flex: 0 0 46px;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--p);
    color: #fff;
    display: grid;
    place-items: center;
    font-size: 22px;
    font-weight: 700;
}

.correction .f {
    margin-bottom: 34px;
}

.correction label {
    font-size: 14px;
}

.req {
    color: #c0392b;
}

.correction input:focus,
.correction select:focus,
.correction textarea:focus {
    box-shadow: 0 0 0 4px rgba(31, 107, 74, 0.18);
}

#correction-file {
    border-style: dashed;
    padding: 18px 10px;
}

#correction-file + small {
    display: block;
    margin-top: 6px;
    font-size: 12px;
}

.correction .consent {
    margin-bottom: 26px;
}

.correction .btn {
    width: 100%;
}

/* Слайдер (переключение только CSS) */
.slider {
    position: relative;
    overflow: hidden;
    border-radius: 12px;
}

.slider > input {
    display: none;
}

.slides {
    display: flex;
    transition: transform 0.55s ease;
}

.slides article {
    position: relative;
    flex: 0 0 100%;
}

.slides img {
    width: 100%;
    height: 360px;
    object-fit: cover;
}

.cap {
    position: absolute;
    inset: auto 0 0 0;
    color: #fff;
    background: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.75));
    padding: 20px;
}

.cap h3 {
    color: #fff;
    margin: 0 0 4px;
}

#slide-1:checked ~ .slides {
    transform: translateX(0);
}

#slide-2:checked ~ .slides {
    transform: translateX(-100%);
}

#slide-3:checked ~ .slides {
    transform: translateX(-200%);
}

#slide-4:checked ~ .slides {
    transform: translateX(-300%);
}

.arrows {
    position: absolute;
    inset: 0;
}

.ar {
    position: absolute;
    inset: 0;
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
}

.ar label {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.85);
    display: grid;
    place-items: center;
    font-size: 24px;
    cursor: pointer;
}

#slide-1:checked ~ .arrows .a1,
#slide-2:checked ~ .arrows .a2,
#slide-3:checked ~ .arrows .a3,
#slide-4:checked ~ .arrows .a4 {
    display: flex;
}

.dots {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 10px;
    display: flex;
    gap: 8px;
    justify-content: center;
}

.dots label {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    border: 1px solid #fff;
    cursor: pointer;
    margin: 0;
}

#slide-1:checked ~ .dots .d1,
#slide-2:checked ~ .dots .d2,
#slide-3:checked ~ .dots .d3,
#slide-4:checked ~ .dots .d4 {
    background: var(--a);
}

/* Сообщения валидации (без JavaScript) */
.field input:placeholder-shown ~ .e {
    display: block;
    color: var(--mu);
}

.field input:invalid:not(:placeholder-shown) ~ .x {
    display: block;
    color: #c0392b;
}

.field input:valid:not(:placeholder-shown) ~ .o {
    display: block;
    color: #2e7d32;
}

.field input:invalid:not(:placeholder-shown) {
    border-color: #c0392b;
}

/* Переключатель темы и анимация */
.theme input {
    display: none;
}

.theme .track {
    display: inline-block;
    padding: 8px 16px;
    border: 2px solid var(--bd);
    border-radius: 99px;
    cursor: pointer;
    font-weight: 700;
}

@keyframes float {
    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-6px);
    }
}

/* Адаптив: 4+ структурных изменения (меню→бургер, 5/4 колонки→2→1, футер). */
@media (max-width: 1000px) {
    .g5 {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (max-width: 820px) {
    .burger {
        display: flex;
    }

    header nav {
        position: absolute;
        left: 0;
        right: 0;
        top: 100%;
        display: none;
        background: var(--sf);
        border-bottom: 1px solid var(--bd);
        padding: 10px 16px;
    }

    #burger:checked ~ nav {
        display: block;
    }

    header nav ul {
        flex-direction: column;
    }

    .g4,
    .g5 {
        grid-template-columns: 1fr 1fr;
    }

    .cols-side,
    .cols-2 {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 520px) {
    .g4,
    .g5 {
        grid-template-columns: 1fr;
    }

    #logo {
        width: 140px;
    }
}
````


Проверка после файла: открой пустую страницу с подключённым CSS — не должно быть ошибок в консоли; шрифт и фон применились. Валидатор CSS позже.

## 2. `index.html` — главная, пункты 1.1–1.8

**Куда:** `module-a/index.html`  
**Когда:** после общего CSS.  
**Что закрывает:** логотип, меню, бургер, поиск, преимущества, 5 карточек, слайдер, партнёры, подвал.

В файле сразу весь каркас и все блоки главной. После вставки проверь по порядку:

- `#logo` — выданный `logo.png`;
- `#main-nav` — 5 пунктов с ID `nav-login`, `nav-register`, `nav-profile`, `nav-catalog`, `go-to-search`;
- `#search-section` + `#search-input` (type `search`) + `#search-button` + `datalist`;
- `#advantages-section` — 4 пункта с иконками;
- `#popular-section` — ровно 5 `article.landmark-card`;
- `#slider-section` — 4 radio, 4 слайда, `#slider-indicators`, стрелки;
- `#partners-section` — 3+ логотипа;
- `#footer` — телефон, e-mail, 7 ссылок.

<!-- file: module-a/index.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Открой Оренбуржье — достопримечательности Оренбургской области</title>
        <link rel="icon" type="image/png" href="media/favicon.png" />
        <link rel="stylesheet" href="css/site.css" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li><a id="nav-catalog" href="#popular-section">Популярные достопримечательности</a></li>
                        <li><a id="go-to-search" href="#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <!-- Hero -->
            <div class="hero">
                <div class="wrap">
                    <h1>Открой Оренбуржье</h1>
                    <p>
                        Платформа о достопримечательностях Оренбургской области. Создана для туристов и путешественников
                        от 16 лет, а также для краеведов Оренбуржья.
                    </p>
                    <a class="btn" href="#search-section">Найти место</a>
                </div>
            </div>

            <!-- Быстрый поиск -->
            <section id="search-section">
                <div class="wrap">
                    <h2>Быстрый поиск по категориям</h2>
                    <p class="mut">Начните вводить название — подсказки появятся сами.</p>
                    <form action="#popular-section">
                        <input
                            type="search"
                            id="search-input"
                            list="tips"
                            placeholder="Например: Музеи, Природные объекты"
                        />
                        <datalist id="tips">
                            <option value="Памятники архитектуры"></option>
                            <option value="Природные объекты"></option>
                            <option value="Музеи"></option>
                            <option value="Исторические места"></option>
                        </datalist>
                        <a
                            class="btn"
                            id="search-button"
                            href="#popular-section"
                            style="margin-top: 8px; display: inline-block"
                            >Найти</a
                        >
                    </form>
                </div>
            </section>

            <!-- Преимущества -->
            <section id="advantages-section">
                <div class="wrap">
                    <h2>Преимущества платформы</h2>
                    <div class="grid g4">
                        <div class="adv">
                            <img src="media/img/icon-upload.svg" alt="" />
                            <h3>Удобная загрузка фотографий</h3>
                            <p class="mut">Снимки загружаются в пару кликов.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-map.svg" alt="" />
                            <h3>Точные координаты на карте</h3>
                            <p class="mut">Каждое место отмечено на карте.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-description.svg" alt="" />
                            <h3>Подробные описания от местных жителей</h3>
                            <p class="mut">Истории и детали от краеведов.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-reviews.svg" alt="" />
                            <h3>Актуальная информация и отзывы путешественников</h3>
                            <p class="mut">Свежие оценки помогают выбрать.</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Популярные: ровно 5 карточек -->
            <section id="popular-section">
                <div class="wrap">
                    <h2>Популярные достопримечательности</h2>
                    <div class="grid g5">
                        <article class="landmark-card card">
                            <img src="media/img/landmark-razval.jpg" alt="Озеро Развал" />
                            <div class="in">
                                <span class="badge">Природный объект</span>
                                <h3>Озеро Развал</h3>
                                <p class="mut">Автор: Ирина Соколова</p>
                                <p class="stars">★★★★☆ 4.8 (124)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-bor.jpg" alt="Бузулукский бор" />
                            <div class="in">
                                <span class="badge">Природный объект</span>
                                <h3>Бузулукский бор</h3>
                                <p class="mut">Автор: Пётр Кузнецов</p>
                                <p class="stars">★★★★★ 4.9 (208)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-karavan-saray.jpg" alt="Караван-Сарай" />
                            <div class="in">
                                <span class="badge">Памятник архитектуры</span>
                                <h3>Караван-Сарай</h3>
                                <p class="mut">Автор: Алия Хасанова</p>
                                <p class="stars">★★★★☆ 4.7 (96)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-museum.jpg" alt="Музей искусств" />
                            <div class="in">
                                <span class="badge">Музей</span>
                                <h3>Музей искусств</h3>
                                <p class="mut">Автор: Сергей Дорохов</p>
                                <p class="stars">★★★★☆ 4.6 (73)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-bridge.jpg" alt="Мост через Урал" />
                            <div class="in">
                                <span class="badge">Историческое место</span>
                                <h3>Мост через Урал</h3>
                                <p class="mut">Автор: Мария Волкова</p>
                                <p class="stars">★★★★☆ 4.5 (61)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            <!-- Слайдер: 4 слайда, только CSS -->
            <section id="slider-section">
                <div class="wrap">
                    <h2>Красоты Оренбуржья</h2>
                    <div class="slider">
                        <input type="radio" name="s" id="slide-1" checked /><input
                            type="radio"
                            name="s"
                            id="slide-2"
                        /><input type="radio" name="s" id="slide-3" /><input type="radio" name="s" id="slide-4" />
                        <div class="slides">
                            <article>
                                <img src="media/img/landmark-mountains.jpg" alt="Губерлинские горы" />
                                <div class="cap">
                                    <h3>Губерлинские горы</h3>
                                    <p>Скальные холмы и ковыльные степи Оренбуржья.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-reservoir.jpg" alt="Ириклинское водохранилище" />
                                <div class="cap">
                                    <h3>Ириклинское водохранилище</h3>
                                    <p>Чистая вода, острова и отличная рыбалка.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-steppe.jpg" alt="Оренбургская степь" />
                                <div class="cap">
                                    <h3>Оренбургская степь</h3>
                                    <p>Весной — ковёр из диких тюльпанов до горизонта.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-razval.jpg" alt="Озеро Развал" />
                                <div class="cap">
                                    <h3>Озеро Развал</h3>
                                    <p>Солёное озеро с целебной водой.</p>
                                </div>
                            </article>
                        </div>
                        <div class="arrows">
                            <span class="ar a1"><label for="slide-4">‹</label><label for="slide-2">›</label></span>
                            <span class="ar a2"><label for="slide-1">‹</label><label for="slide-3">›</label></span>
                            <span class="ar a3"><label for="slide-2">‹</label><label for="slide-4">›</label></span>
                            <span class="ar a4"><label for="slide-3">‹</label><label for="slide-1">›</label></span>
                        </div>
                        <div class="dots" id="slider-indicators">
                            <label class="d1" for="slide-1"></label><label class="d2" for="slide-2"></label
                            ><label class="d3" for="slide-3"></label><label class="d4" for="slide-4"></label>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Партнёры -->
            <section id="partners-section">
                <div class="wrap">
                    <h2>Наши партнёры</h2>
                    <div class="partners">
                        <img src="media/img/partner-museum.svg" alt="Краеведческий музей" />
                        <img src="media/img/partner-reserve.svg" alt="Заповедник Оренбургский" />
                        <img src="media/img/partner-admin.svg" alt="Администрация области" />
                        <img src="media/img/partner-resort.svg" alt="Курорт Соль-Илецк" />
                    </div>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a>
                    <a href="login.html">Вход</a>
                    <a href="register.html">Регистрация</a>
                    <a href="profile.html">Личный кабинет</a>
                    <a href="landmark.html">Страница достопримечательности</a>
                    <a href="admin.html">Административная панель</a>
                    <a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: открой в Chrome, выключи JS. Бургер раскрывается, слайдер листается точками и стрелками, на 360 px нет горизонтального скролла. Баллы: 0.5 логотип, 0.6 меню, 0.8 бургер, 0.2+0.3 поиск, 0.6 преимущества, 0.4+0.6 карточки, 0.4+0.3+0.8+1.3 слайдер, 0.5 партнёры, 0.2+0.2+0.5 подвал.

## 3. `login.html` — вход (ТЗ 2)

**Куда:** `module-a/login.html`  
**Когда:** после главной, когда каркас уже проверен.  
**Что закрывает:** поля e-mail/пароль, кнопка, ссылка «Забыли пароль?», корректные типы.

Скопируй шапку/подвал из `index.html`, замени `<main>`. Не меняй логотип и меню.

<!-- file: module-a/login.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Вход — Открой Оренбуржье</title>
        <link rel="stylesheet" href="css/site.css" />
    </head>

    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li>
                            <a id="nav-catalog" href="index.html#popular-section">Популярные достопримечательности</a>
                        </li>
                        <li><a id="go-to-search" href="index.html#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <section>
                <div class="wrap" style="max-width: 460px">
                    <h1>Вход в личный кабинет</h1>
                    <form action="profile.html" method="post">
                        <div class="f">
                            <label for="email">E-mail</label
                            ><input type="email" id="email" placeholder="you@example.com" required />
                        </div>
                        <div class="f">
                            <label for="password">Пароль</label
                            ><input type="password" id="password" placeholder="Ваш пароль" minlength="5" required />
                        </div>
                        <button class="btn" type="submit">Войти</button>
                    </form>
                    <p><a href="#">Забыли пароль?</a> · <a href="register.html">Зарегистрироваться</a></p>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a><a href="login.html">Вход</a><a href="register.html">Регистрация</a
                    ><a href="profile.html">Личный кабинет</a><a href="landmark.html">Страница достопримечательности</a
                    ><a href="admin.html">Административная панель</a><a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: `input type="email"` и `input type="password"`; обе ссылки/кнопки кликабельны. Баллы 0.5 + 0.4.

## 4. `register.html` — регистрация (ТЗ 3)

**Куда:** `module-a/register.html`  
**Когда:** после входа.  
**Что закрывает:** обязательные и необязательные поля, три состояния сообщений.

В ТЗ не требуется реальная валидация — нужно **показать** три состояния. В файле специально подставлены значения: одно поле пустое, одно некорректное, одно корректное; CSS показывает нужное сообщение у каждого.

<!-- file: module-a/register.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Регистрация — Открой Оренбуржье</title>
        <link rel="stylesheet" href="css/site.css" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li>
                            <a id="nav-catalog" href="index.html#popular-section">Популярные достопримечательности</a>
                        </li>
                        <li><a id="go-to-search" href="index.html#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <section>
                <div class="wrap" style="max-width: 520px">
                    <h1>Регистрация</h1>
                    <form action="login.html" method="post">
                        <div class="f field">
                            <label for="r-email">E-mail</label>
                            <input type="email" id="r-email" placeholder="you@example.com" value="anna@" required />
                            <span class="msg e">Заполните обязательное поле.</span
                            ><span class="msg x">Некорректный e-mail.</span
                            ><span class="msg o">E-mail указан корректно.</span>
                        </div>
                        <div class="f field">
                            <label for="r-last">Фамилия</label>
                            <input type="text" id="r-last" placeholder="Иванов" minlength="2" required />
                            <span class="msg e">Заполните обязательное поле.</span
                            ><span class="msg x">Слишком короткая фамилия.</span
                            ><span class="msg o">Фамилия указана корректно.</span>
                        </div>
                        <div class="f field">
                            <label for="r-first">Имя</label>
                            <input type="text" id="r-first" placeholder="Иван" value="Анна" minlength="2" required />
                            <span class="msg e">Заполните обязательное поле.</span
                            ><span class="msg x">Слишком короткое имя.</span
                            ><span class="msg o">Имя указано корректно.</span>
                        </div>
                        <div class="f field">
                            <label for="r-pass">Пароль</label>
                            <input
                                type="password"
                                id="r-pass"
                                placeholder="Минимум 6 символов"
                                minlength="6"
                                pattern="(?=.*[0-9]).{6,}"
                                required
                            />
                            <span class="msg e">Заполните обязательное поле.</span
                            ><span class="msg x">Пароль слишком простой.</span
                            ><span class="msg o">Пароль надёжный.</span>
                        </div>
                        <div class="f field">
                            <label for="r-pass2">Повтор пароля</label>
                            <input type="password" id="r-pass2" placeholder="Повторите пароль" minlength="6" required />
                            <span class="msg e">Повторите пароль.</span><span class="msg x">Пароли не совпадают.</span
                            ><span class="msg o">Пароли совпадают.</span>
                        </div>
                        <div class="f">
                            <label for="r-bd">Дата рождения (необязательно)</label><input type="date" id="r-bd" />
                        </div>
                        <div class="f">
                            <label for="r-ph">Номер телефона (необязательно)</label
                            ><input type="tel" id="r-ph" placeholder="+7 (___) ___-__-__" />
                        </div>
                        <div class="f">
                            <label><input type="checkbox" required /> Согласен на обработку персональных данных</label>
                        </div>
                        <button class="btn" type="submit">Зарегистрироваться</button>
                    </form>
                    <p>Уже есть аккаунт? <a href="login.html">Войти</a></p>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a><a href="login.html">Вход</a><a href="register.html">Регистрация</a
                    ><a href="profile.html">Личный кабинет</a><a href="landmark.html">Страница достопримечательности</a
                    ><a href="admin.html">Административная панель</a><a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: на странице одновременно видны зелёное, красное и серое сообщения; чекбокс обязателен; дата рождения и телефон необязательны. Баллы: 0.6 + 0.3 + 0.3+0.3+0.3.

## 5. `profile.html` — личный кабинет (ТЗ 4)

**Куда:** `module-a/profile.html`  
**Когда:** после регистрации.  
**Что закрывает:** информация о пользователе, 3 карточки, форма добавления, переключатель темы, меню с выходом.

В меню этой страницы нет «Войти» и «Регистрация», есть выход. Тема переключается CSS-чекбоксом.

<!-- file: module-a/profile.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Личный кабинет — Открой Оренбуржье</title>
        <link rel="stylesheet" href="css/site.css" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li>
                            <a id="nav-catalog" href="index.html#popular-section">Популярные достопримечательности</a>
                        </li>
                        <li><a id="go-to-search" href="index.html#search-section">Поиск достопримечательностей</a></li>
                        <li><a id="nav-logout" href="login.html">Выйти</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <section>
                <div class="wrap">
                    <h1>Личный кабинет</h1>
                    <div class="grid cols-side">
                        <div>
                            <div class="card in">
                                <h2>Информация о пользователе</h2>
                                <ul id="user-info" style="list-style: none; padding: 0">
                                    <li>E-mail: <b>anna.kraeva@example.com</b></li>
                                    <li>Имя: <b>Анна</b></li>
                                    <li>Фамилия: <b>Краева</b></li>
                                    <li>Дата рождения: <b>14.05.1996</b></li>
                                    <li>Телефон: <b>+7 912 345-67-89</b></li>
                                </ul>
                            </div>
                            <div class="card in" id="profile-settings" style="margin-top: 16px">
                                <h2>Настройки профиля</h2>
                                <label class="theme"
                                    ><input type="checkbox" id="theme-toggle" /><span class="track"
                                        >Тёмная тема</span
                                    ></label
                                >
                            </div>
                        </div>
                        <div>
                            <div class="card in">
                                <h2>Мои достопримечательности</h2>
                                <div id="my-landmarks">
                                    <div class="card in">
                                        <b>Караван-Сарай</b>
                                        <p class="mut">Одобрена · 12.03.2026</p>
                                        <a href="#add-landmark-form">Редактировать</a>
                                    </div>
                                    <div class="card in">
                                        <b>Оренбургская степь</b>
                                        <p class="mut">На проверке · 02.04.2026</p>
                                        <a href="#add-landmark-form">Редактировать</a>
                                    </div>
                                    <div class="card in">
                                        <b>Ириклинское водохранилище</b>
                                        <p class="mut">Отклонена · 21.02.2026</p>
                                        <a href="#add-landmark-form">Редактировать</a>
                                    </div>
                                </div>
                            </div>

                            <div class="card in" style="margin-top: 16px">
                                <h2>Добавить достопримечательность</h2>
                                <form id="add-landmark-form" action="#" enctype="multipart/form-data">
                                    <div class="f">
                                        <label for="a-title">Название достопримечательности</label
                                        ><input type="text" id="a-title" placeholder="Название" required />
                                    </div>
                                    <div class="f">
                                        <label for="a-cat">Категория достопримечательности</label>
                                        <select id="a-cat" required>
                                            <option value="">Выберите категорию</option>
                                            <option>Памятник архитектуры</option>
                                            <option>Природный объект</option>
                                            <option>Музей</option>
                                            <option>Историческое место</option>
                                            <option>Религиозное сооружение</option>
                                            <option>Другое</option>
                                        </select>
                                    </div>
                                    <div class="f">
                                        <label for="a-desc">Описание достопримечательности</label
                                        ><textarea id="a-desc" rows="4" placeholder="Описание"></textarea>
                                    </div>
                                    <div class="f">
                                        <label for="a-img">Изображение</label
                                        ><input type="file" id="a-img" accept="image/*" />
                                    </div>
                                    <button class="btn" type="submit">Отправить на модерацию</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a><a href="login.html">Вход</a><a href="register.html">Регистрация</a
                    ><a href="profile.html">Личный кабинет</a><a href="landmark.html">Страница достопримечательности</a
                    ><a href="admin.html">Административная панель</a><a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: `#user-info` содержит 5 полей; `#my-landmarks` — 3 карточки; `#add-landmark-form` — все поля; `#profile-settings` — переключатель темы; клик по нему меняет фон. Баллы 0.4+0.4+0.3+0.4+0.3+0.3.

## 6. `landmark.html` — достопримечательность (ТЗ 5)

**Куда:** `module-a/landmark.html`  
**Когда:** после кабинета.  
**Что закрывает:** описание, категория, 3 комментария, печать, форма «Предложить исправление».

Форма должна совпадать с `media/design/form.png` по 10 параметрам: граница, шрифт, радиусы, иконка, прозрачность, заголовок, размер текста, placeholder, отступы, порядок.

<!-- file: module-a/landmark.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Караван-Сарай — достопримечательность</title>
        <link rel="stylesheet" href="css/site.css" />
        <link rel="stylesheet" href="css/print.css" media="print" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li>
                            <a id="nav-catalog" href="index.html#popular-section">Популярные достопримечательности</a>
                        </li>
                        <li><a id="go-to-search" href="index.html#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <section>
                <div class="wrap">
                    <h1>Караван-Сарай</h1>
                    <p class="print-only">Добро пожаловать!</p>
                    <p class="mut"><span class="badge">Памятник архитектуры</span> Опубликовано: 12.03.2026</p>
                    <div class="card cover"><img src="media/img/landmark-karavan-saray.jpg" alt="Караван-Сарай" /></div>
                    <h2>Описание</h2>
                    <p>
                        Караван-Сарай — историко-архитектурный комплекс, построенный в 1837–1846 годах в Оренбурге. Он
                        задумывался как гостиный двор и духовный центр для башкирского и мишарского населения края. В
                        состав входят мечеть с высоким минаретом, главный корпус и исторические постройки в стиле
                        классицизма.
                    </p>
                    <p>Сегодня Караван-Сарай — один из главных символов Оренбурга и объект культурного наследия.</p>

                    <div class="comments">
                        <h2>Комментарии о достопримечательности</h2>
                        <div class="card in">
                            <p><b>Марина Волкова</b> · публикация: 18.03.2026</p>
                            <p>Величественное место! Минарет виден издалека.</p>
                        </div>
                        <div class="card in">
                            <p><b>Ринат Юсупов</b> · публикация: 25.03.2026</p>
                            <p>Много узнал об истории края на экскурсии.</p>
                        </div>
                        <div class="card in">
                            <p><b>Елена Смирнова</b> · публикация: 01.04.2026</p>
                            <p>Отличное место для прогулки семьёй.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="correction">
                <div class="wrap" style="max-width: 620px">
                    <div class="card in">
                        <div class="form-head">
                            <span class="hint">?</span>
                            <div>
                                <h2>Предложить исправление</h2>
                                <p class="mut">Помогите сделать информацию точнее</p>
                            </div>
                        </div>
                        <form id="correction-form" action="#" enctype="multipart/form-data">
                            <div class="f">
                                <label for="correction-name">Имя пользователя <span class="req">*</span></label>
                                <input type="text" id="correction-name" placeholder="Иван Петров" required />
                            </div>
                            <div class="f">
                                <label for="correction-email"
                                    >E-mail для обратной связи <span class="req">*</span></label
                                >
                                <input type="email" id="correction-email" placeholder="you@example.com" required />
                            </div>
                            <div class="f">
                                <label for="correction-type">Тип исправления <span class="req">*</span></label>
                                <select id="correction-type" required>
                                    <option value="">Выберите тип</option>
                                    <option>Неточность в описании</option>
                                    <option>Устаревшие данные</option>
                                    <option>Некорректные координаты</option>
                                    <option>Некачественное фото</option>
                                    <option>Другое</option>
                                </select>
                            </div>
                            <div class="f">
                                <label for="correction-text"
                                    >Описание предлагаемого исправления <span class="req">*</span></label
                                >
                                <textarea
                                    id="correction-text"
                                    rows="4"
                                    placeholder="Опишите, что нужно исправить..."
                                    required
                                ></textarea>
                            </div>
                            <div class="f">
                                <label for="correction-file">Подтверждающее фото</label>
                                <input type="file" id="correction-file" accept="image/*" />
                                <small class="mut">Перетащите файл или нажмите для выбора (jpg, png, до 5 Мб)</small>
                            </div>
                            <div class="f consent">
                                <label
                                    ><input type="checkbox" id="correction-consent" required /> Согласен на обработку
                                    персональных данных</label
                                >
                            </div>
                            <button class="btn" id="correction-submit" type="submit">Отправить</button>
                        </form>
                    </div>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a><a href="login.html">Вход</a><a href="register.html">Регистрация</a
                    ><a href="profile.html">Личный кабинет</a><a href="landmark.html">Страница достопримечательности</a
                    ><a href="admin.html">Административная панель</a><a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: 3 комментария с датой и именем; Ctrl+P — только название, серое изображение, «Добро пожаловать!», без шапки/подвала/формы; форма содержит 7 ID. Баллы: 0.5+0.5+1+0.9+1.75.

## 7. `css/print.css` — печать

**Куда:** `module-a/css/print.css`  
**Когда:** сразу после `landmark.html`, пока не ушёл дальше.  
**Что закрывает:** печать 1 балл.

Подключение в `landmark.html` уже есть: `<link rel="stylesheet" href="css/print.css" media="print">`.

<!-- file: module-a/css/print.css -->
````css
@charset "UTF-8";
/* print.css — печать страницы достопримечательности: только название, ч/б фото и «Добро пожаловать!». */
@media print {
    * {
        background: transparent !important;
        color: #000 !important;
        box-shadow: none !important;
    }
    header,
    footer,
    nav,
    .correction,
    .comments,
    .mut,
    .btn {
        display: none !important;
    }
    .print-only {
        display: block !important;
        font-size: 1.6rem;
        font-weight: 700;
    }
    img {
        filter: grayscale(100%) !important;
    }
    .card,
    img {
        border: 0 !important;
        border-radius: 0 !important;
    }
}
````


Проверка: Ctrl+P, предпросмотр. Если остались шапка, подвал или форма — исправляй селекторы.

## 8. `admin.html` — админ-панель (ТЗ 6)

**Куда:** `module-a/admin.html`  
**Когда:** после страницы достопримечательности.  
**Что закрывает:** форма добавления, список из 3 карточек.

В списке только название, статус и дата — не добавляй цену/описание.

<!-- file: module-a/admin.html -->
````html
<!doctype html>
<html lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Административная панель — Открой Оренбуржье</title>
        <link rel="stylesheet" href="css/site.css" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li>
                            <a id="nav-catalog" href="index.html#popular-section">Популярные достопримечательности</a>
                        </li>
                        <li><a id="go-to-search" href="index.html#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <section>
                <div class="wrap">
                    <h1>Административная панель</h1>
                    <div class="grid cols-2">
                        <div class="card in">
                            <h2>Новая достопримечательность</h2>
                            <form id="admin-add-form" action="#" enctype="multipart/form-data">
                                <div class="f">
                                    <label for="ad-title">Название достопримечательности</label
                                    ><input type="text" id="ad-title" placeholder="Название" />
                                </div>
                                <div class="f">
                                    <label for="ad-cat">Категория</label>
                                    <select id="ad-cat">
                                        <option>Памятник архитектуры</option>
                                        <option>Природный объект</option>
                                        <option>Музей</option>
                                        <option>Историческое место</option>
                                        <option>Религиозное сооружение</option>
                                        <option>Другое</option>
                                    </select>
                                </div>
                                <div class="f">
                                    <label for="ad-cover">Изображение обложки</label
                                    ><input type="file" id="ad-cover" accept="image/*" />
                                </div>
                                <div class="f">
                                    <label for="ad-author">Автор публикации (ФИО или организация)</label
                                    ><input type="text" id="ad-author" placeholder="Автор" />
                                </div>
                                <div class="f">
                                    <label for="ad-desc">Описание достопримечательности</label
                                    ><textarea id="ad-desc" rows="4" placeholder="Описание"></textarea>
                                </div>
                                <div class="f">
                                    <label for="ad-gal">Загрузка дополнительных изображений</label
                                    ><input type="file" id="ad-gal" accept="image/*" multiple />
                                </div>
                                <button class="btn" type="submit">Добавить достопримечательность</button>
                            </form>
                        </div>

                        <div class="card in">
                            <h2>Список достопримечательностей</h2>
                            <div id="admin-landmarks-list">
                                <div class="card in">
                                    <b>Караван-Сарай</b>
                                    <p class="mut">Одобрена · 12.03.2026</p>
                                </div>
                                <div class="card in">
                                    <b>Оренбургская степь</b>
                                    <p class="mut">На проверке · 02.04.2026</p>
                                </div>
                                <div class="card in">
                                    <b>Ириклинское водохранилище</b>
                                    <p class="mut">Отклонена · 21.02.2026</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a><a href="login.html">Вход</a><a href="register.html">Регистрация</a
                    ><a href="profile.html">Личный кабинет</a><a href="landmark.html">Страница достопримечательности</a
                    ><a href="admin.html">Административная панель</a><a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: `#admin-add-form` содержит все 7 полей; `#admin-landmarks-list` — 3 карточки. Баллы 0.6+0.6.

## 9. `index_dark.html` — тёмная главная (ТЗ 7)

**Куда:** `module-a/index_dark.html`  
**Когда:** последним, когда главная уже стабильна.  
**Что закрывает:** тёмная тема 1 балл + обязательный файл.

Это копия `index.html` с `class="dark"` на `<html>` и другим `<title>`.

<!-- file: module-a/index_dark.html -->
````html
<!doctype html>
<html class="dark" lang="ru">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Открой Оренбуржье — тёмная тема</title>
        <link rel="stylesheet" href="css/site.css" />
    </head>
    <body>
        <header>
            <div class="wrap bar">
                <a href="index.html"><img id="logo" src="media/logo.png" alt="Логотип «Открой Оренбуржье»" /></a>
                <input type="checkbox" id="burger" />
                <label class="burger" for="burger"><span></span><span></span><span></span></label>
                <nav id="main-nav">
                    <ul>
                        <li><a id="nav-login" href="login.html">Войти</a></li>
                        <li><a id="nav-register" href="register.html">Регистрация</a></li>
                        <li><a id="nav-profile" href="profile.html">Личный кабинет</a></li>
                        <li><a id="nav-catalog" href="#popular-section">Популярные достопримечательности</a></li>
                        <li><a id="go-to-search" href="#search-section">Поиск достопримечательностей</a></li>
                    </ul>
                </nav>
            </div>
        </header>

        <main>
            <!-- Hero -->
            <div class="hero">
                <div class="wrap">
                    <h1>Открой Оренбуржье</h1>
                    <p>
                        Платформа о достопримечательностях Оренбургской области. Создана для туристов и путешественников
                        от 16 лет, а также для краеведов Оренбуржья.
                    </p>
                    <a class="btn" href="#search-section">Найти место</a>
                </div>
            </div>

            <!-- Быстрый поиск -->
            <section id="search-section">
                <div class="wrap">
                    <h2>Быстрый поиск по категориям</h2>
                    <p class="mut">Начните вводить название — подсказки появятся сами.</p>
                    <form action="#popular-section">
                        <input
                            type="search"
                            id="search-input"
                            list="tips"
                            placeholder="Например: Музеи, Природные объекты"
                        />
                        <datalist id="tips">
                            <option value="Памятники архитектуры"></option>
                            <option value="Природные объекты"></option>
                            <option value="Музеи"></option>
                            <option value="Исторические места"></option>
                        </datalist>
                        <a
                            class="btn"
                            id="search-button"
                            href="#popular-section"
                            style="margin-top: 8px; display: inline-block"
                            >Найти</a
                        >
                    </form>
                </div>
            </section>

            <!-- Преимущества -->
            <section id="advantages-section">
                <div class="wrap">
                    <h2>Преимущества платформы</h2>
                    <div class="grid g4">
                        <div class="adv">
                            <img src="media/img/icon-upload.svg" alt="" />
                            <h3>Удобная загрузка фотографий</h3>
                            <p class="mut">Снимки загружаются в пару кликов.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-map.svg" alt="" />
                            <h3>Точные координаты на карте</h3>
                            <p class="mut">Каждое место отмечено на карте.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-description.svg" alt="" />
                            <h3>Подробные описания от местных жителей</h3>
                            <p class="mut">Истории и детали от краеведов.</p>
                        </div>
                        <div class="adv">
                            <img src="media/img/icon-reviews.svg" alt="" />
                            <h3>Актуальная информация и отзывы путешественников</h3>
                            <p class="mut">Свежие оценки помогают выбрать.</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Популярные: ровно 5 карточек -->
            <section id="popular-section">
                <div class="wrap">
                    <h2>Популярные достопримечательности</h2>
                    <div class="grid g5">
                        <article class="landmark-card card">
                            <img src="media/img/landmark-razval.jpg" alt="Озеро Развал" />
                            <div class="in">
                                <span class="badge">Природный объект</span>
                                <h3>Озеро Развал</h3>
                                <p class="mut">Автор: Ирина Соколова</p>
                                <p class="stars">★★★★☆ 4.8 (124)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-bor.jpg" alt="Бузулукский бор" />
                            <div class="in">
                                <span class="badge">Природный объект</span>
                                <h3>Бузулукский бор</h3>
                                <p class="mut">Автор: Пётр Кузнецов</p>
                                <p class="stars">★★★★★ 4.9 (208)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-karavan-saray.jpg" alt="Караван-Сарай" />
                            <div class="in">
                                <span class="badge">Памятник архитектуры</span>
                                <h3>Караван-Сарай</h3>
                                <p class="mut">Автор: Алия Хасанова</p>
                                <p class="stars">★★★★☆ 4.7 (96)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-museum.jpg" alt="Музей искусств" />
                            <div class="in">
                                <span class="badge">Музей</span>
                                <h3>Музей искусств</h3>
                                <p class="mut">Автор: Сергей Дорохов</p>
                                <p class="stars">★★★★☆ 4.6 (73)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                        <article class="landmark-card card">
                            <img src="media/img/landmark-bridge.jpg" alt="Мост через Урал" />
                            <div class="in">
                                <span class="badge">Историческое место</span>
                                <h3>Мост через Урал</h3>
                                <p class="mut">Автор: Мария Волкова</p>
                                <p class="stars">★★★★☆ 4.5 (61)</p>
                                <a class="btn" href="landmark.html">Подробнее</a>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            <!-- Слайдер: 4 слайда, только CSS -->
            <section id="slider-section">
                <div class="wrap">
                    <h2>Красоты Оренбуржья</h2>
                    <div class="slider">
                        <input type="radio" name="s" id="slide-1" checked /><input
                            type="radio"
                            name="s"
                            id="slide-2"
                        /><input type="radio" name="s" id="slide-3" /><input type="radio" name="s" id="slide-4" />
                        <div class="slides">
                            <article>
                                <img src="media/img/landmark-mountains.jpg" alt="Губерлинские горы" />
                                <div class="cap">
                                    <h3>Губерлинские горы</h3>
                                    <p>Скальные холмы и ковыльные степи Оренбуржья.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-reservoir.jpg" alt="Ириклинское водохранилище" />
                                <div class="cap">
                                    <h3>Ириклинское водохранилище</h3>
                                    <p>Чистая вода, острова и отличная рыбалка.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-steppe.jpg" alt="Оренбургская степь" />
                                <div class="cap">
                                    <h3>Оренбургская степь</h3>
                                    <p>Весной — ковёр из диких тюльпанов до горизонта.</p>
                                </div>
                            </article>
                            <article>
                                <img src="media/img/landmark-razval.jpg" alt="Озеро Развал" />
                                <div class="cap">
                                    <h3>Озеро Развал</h3>
                                    <p>Солёное озеро с целебной водой.</p>
                                </div>
                            </article>
                        </div>
                        <div class="arrows">
                            <span class="ar a1"><label for="slide-4">‹</label><label for="slide-2">›</label></span>
                            <span class="ar a2"><label for="slide-1">‹</label><label for="slide-3">›</label></span>
                            <span class="ar a3"><label for="slide-2">‹</label><label for="slide-4">›</label></span>
                            <span class="ar a4"><label for="slide-3">‹</label><label for="slide-1">›</label></span>
                        </div>
                        <div class="dots" id="slider-indicators">
                            <label class="d1" for="slide-1"></label><label class="d2" for="slide-2"></label
                            ><label class="d3" for="slide-3"></label><label class="d4" for="slide-4"></label>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Партнёры -->
            <section id="partners-section">
                <div class="wrap">
                    <h2>Наши партнёры</h2>
                    <div class="partners">
                        <img src="media/img/partner-museum.svg" alt="Краеведческий музей" />
                        <img src="media/img/partner-reserve.svg" alt="Заповедник Оренбургский" />
                        <img src="media/img/partner-admin.svg" alt="Администрация области" />
                        <img src="media/img/partner-resort.svg" alt="Курорт Соль-Илецк" />
                    </div>
                </div>
            </section>
        </main>

        <footer id="footer">
            <div class="wrap">
                <p>
                    <a href="tel:+78007654321">8-800-765-43-21</a> ·
                    <a href="mailto:info@orenlandmarks.ru">info@orenlandmarks.ru</a>
                </p>
                <nav>
                    <a href="index.html">Главная</a>
                    <a href="login.html">Вход</a>
                    <a href="register.html">Регистрация</a>
                    <a href="profile.html">Личный кабинет</a>
                    <a href="landmark.html">Страница достопримечательности</a>
                    <a href="admin.html">Административная панель</a>
                    <a href="index_dark.html">Главная - тёмная тема</a>
                </nav>
            </div>
        </footer>
    </body>
</html>
````


Проверка: 4+ отличия от светлой (фон, текст, акцент, кнопки, карточки, границы), контраст читается.

## 10. Медиа и финальные проверки

Скопированные файлы (не текст, а бинарники):

- `media/logo.png`, `media/favicon.png`, `media/colors.png`;
- `media/fonts/*` — минимум один шрифт;
- `media/img/*.jpg` — 8 фото;
- `media/img/partner-*.svg` — 4 логотипа;
- `media/img/icon-*.svg` — 4 иконки;
- `media/design/form.png` и `media/design/form/description.txt`.

Финальный чек-лист:

- [ ] 7 страниц открываются по прямым ссылкам;
- [ ] на всех `#logo`, `#main-nav`, `#footer`;
- [ ] 5 карточек, 4 слайда, 3 комментария, 3+3 карточки;
- [ ] JS выключен — бургер, слайдер, тема, сообщения работают;
- [ ] 360/1920 — нет горизонтального скролла, 4+ структурных изменения;
- [ ] Ctrl+P на `landmark.html`;
- [ ] форма исправления по макету;
- [ ] HTML/CSS валидны, орфография, медиа сжаты;
- [ ] 2 CSS-файла, комментарии, нет `.idea/.vscode`, 4+ коммита.

## 11. Что не делать

- `catalog.html` — в критериях А его нет.
- Реальную валидацию регистрации — нужны только сообщения.
- JS для бургера/слайдера/темы.
- Сложные анимации сверх hover/transition и слайдера.
