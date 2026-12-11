# POSIDONIA — official website

Official website of **POSIDONIA**, a Cyprus-based startup developing natural insulation and eco-plastic from responsibly sourced, beach-cast Mediterranean seagrass (*Posidonia oceanica*).

> From the Mediterranean. For a Sustainable Future.

Живой сайт: **https://ruslanfsb.github.io/Sait-fof-POSIDONIA/**

## Что внутри

- **Интро-заставка** с логотипом — один раз за сессию, пропускается при `prefers-reduced-motion`.
- **История «из моря в материал»** — первый экран переходит в закреплённую сцену из шести глав. Сцену ведёт прокрутка:
  - настоящий подводный луг (фото) с WebGL-светом и каустиками поверх, ленты листьев реагируют на курсор;
  - листья отрываются и плывут к берегу;
  - берег — фото «шара Нептуна» на пляже;
  - сушка и сито;
  - пучок волокон под лабораторной линейкой;
  - три материала.
  Тот же текст доступен без анимации (`prefers-reduced-motion`) и без JavaScript.
- **Манифест** с подсветкой слов при прокрутке.
- **Фото-секция «Protected. Never harvested.»** — снимок луга раскрывается из рамки на весь экран, пока секция закреплена.
- **Бегущая строка** — ускоряется вместе со скроллом и идёт назад при прокрутке вверх.
- **Слой анимаций** (загружается после загрузки страницы, только без `prefers-reduced-motion`): плавный скролл Lenis на компьютере, построчное появление заголовков (GSAP SplitText), раскрытие изображений при скролле, курсор-кольцо с подписью «Inspect» над материалами, «магнитные» кнопки. Без него сайт полностью работает.
- **«Паспорта» материалов** с лупой: при наведении видна иллюстрированная микроструктура. На телефонах вместо лупы — врезка.
- **Хартия ответственности, команда** (генеративные портреты, пока нет фото), **дорожная карта** с «волной» этапов и планом будущего завода.
- **Партнёрство** — переключатель аудитории: инвесторы, наука, производство, стройка, экологические организации. Кнопка сразу подставляет тему в форму.
- **FAQ** — честные ответы на вопросы жюри и партнёров. Он же размечен структурированными данными для поисковиков.
- **Рабочая форма заявок** (Supabase, ЕС) и **анонимная статистика** (без cookies и IP, уважает Do Not Track).
- Локальное время Кипра, плавные переходы между страницами, предзагрузка шрифтов первого экрана.

## Стек

- **Vite 8 + TypeScript**, без фреймворка. Весь текст рендерится в HTML на этапе сборки из одного файла контента (`src/content/site.ts`).
- Иллюстрации материалов генерируются кодом в отдельные SVG-файлы (`dist/art/*.svg`) и грузятся лениво.
- Анимации — **GSAP 3.15** (ScrollTrigger, SplitText; с 2025 года GSAP бесплатен, включая коммерческое использование) и **Lenis** для плавного скролла. Это отдельный чанк, который грузится в простое браузера.
- Фото — в `public/photos/` (AVIF, WebP и JPEG в нескольких ширинах).
- Шрифты Instrument Serif, Manrope и IBM Plex Mono — локально (`@fontsource`), без запросов к Google.
- Бэкенд формы и статистики — Supabase, проект `posidonia-website`, регион Frankfurt (eu-central-1).
- Проверки: `tsc`, ESLint, html-validate, Playwright (1440 px и 375 px), axe-core (WCAG 2.1 A/AA).

## Команды

```bash
npm install          # установить зависимости
npm run dev          # локальный сервер разработки (http://localhost:5173)
npm run build        # сборка в папку dist/
npm run preview      # просмотр собранной версии
npm run check        # всё сразу: типы, линтер, сборка, валидация HTML, тесты
npm run assets       # пересоздать favicon / OG-картинку / posidonia-logo.svg из логотипа
```

Для тестов нужен Chromium для Playwright: `npx playwright install chromium` (один раз).

## Один раз: включить форму и статистику

Публичный ключ Supabase по замыслу может только **добавлять** строки: читать заявки им нельзя. Но и он не хранится в коде — сборка берёт его из переменной репозитория.

1. GitHub → репозиторий → **Settings → Secrets and variables → Actions → вкладка Variables → New repository variable**.
2. Name: `SUPABASE_PUBLISHABLE_KEY`, Value: публичный ключ проекта.
   Где взять ключ: Supabase → проект `posidonia-website` → **Project Settings → API Keys → Publishable key**.
3. Перезапустить публикацию: **Actions → Check & deploy to GitHub Pages → Run workflow**.

Без ключа сайт работает, но форма показывает «inbox is being set up», а статистика не пишется.

Workflow `keepalive.yml` раз в день делает лёгкий запрос к базе. Бесплатные проекты Supabase приостанавливаются после недели низкой активности, и форма перестала бы работать.

## Где читать заявки и статистику

- **Заявки:** Supabase → проект `posidonia-website` → **Table Editor → `contact_messages`**.
- **Посещения по дням:** **Table Editor → `page_views_daily`**. Сырые данные — в `page_views`.

Защита на стороне базы:
- аноним может только добавить строку в разрешённые колонки;
- одинаковая заявка в течение часа отклоняется;
- больше 30 заявок за 10 минут — отклоняются;
- время ставит сервер.

## Где что редактировать

| Что | Файл |
| --- | --- |
| **Весь текст сайта**, email, адрес сайта, соцсети, имена и фото основателей, главы истории, FAQ | `src/content/site.ts` |
| Логотип (векторная копия `brand/posidonia-logo-original.jpg`) | пути — `src/render/logo-paths.ts`, цвета — `src/render/brand.ts`; после изменений `npm run assets` |
| Цвета, шрифты, отступы | `src/styles/base.css` (токены в `:root`) |
| Разметка секций | `src/render/sections.ts` |
| Сцены истории (частицы, луг, свет) | `src/client/voyage/*` |
| Иллюстрации материалов и портреты | `src/render/art.ts` |
| Фото и подписи авторов | файлы — `public/photos/`, данные и лицензии — `photos` в `src/content/site.ts` |
| Анимации (скролл, заголовки, курсор) | `src/client/cinema.ts` |

### Что ещё заполнить

В `src/content/site.ts`, объект `company`:

1. **`email`** — публичный адрес для связи. Пока на сайте «To be published».
2. **`socials`** — ссылки на LinkedIn или Instagram. Пустые не отображаются.
3. **Основатели** — `team.founders[].name` и `photo`. Квадратное фото положить в `public/team/…` и указать путь, например `team/ceo.jpg`. Пока вместо фото — генеративные портреты с подписью, что это иллюстрации.

## Деплой

- **GitHub Pages:** workflow `.github/workflows/deploy.yml`. При пуше в `main` он проверяет типы, линтер, HTML, гоняет тесты, собирает сайт и публикует `dist/`. Нужно один раз включить **Settings → Pages → Source: GitHub Actions** (уже сделано).
- **Обычный хостинг:** `npm ci && npm run build`, затем загрузить содержимое `dist/`. Пути относительные (`base: './'`).

## Принципы контента

Сайт намеренно не содержит выдуманных фактов:
- нет показателей теплопроводности, сертификатов, наград, инвестиций, партнёров, мощностей и дат;
- все три продукта — «In development», будущие направления — «Future research»;
- иллюстрации подписаны как концептуальные, не фотографии и не микроснимки;
- фотографии — не наши и не с Кипра: это снимки с Wikimedia Commons под свободными лицензиями, место съёмки указано в подписи.

### Фотографии и лицензии

| Снимок | Автор | Лицензия | Источник |
| --- | --- | --- | --- |
| Луг Posidonia, Calanque de Sormiou, Франция | Karim Saari | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_meadow_-_Underwater_observation_and_exploration_-_Calanque_de_Sormiou_-_2022.jpg) |
| Луг и стая сальп, Calanque de Sormiou, Франция | Karim Saari | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_meadow_and_school_of_Salema_porgy_-_Exploration_and_observation_-_Calanque_de_Sormiou_-_June_2022.jpg) |
| Шар Нептуна на пляже | Ezu (Martino A. Sabia) | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_spheroid.jpg) |

Снимки обрезаны, уменьшены и тонированы — это указано в подвале сайта вместе с авторами и ссылками на лицензии. Изменённый снимок под CC BY-SA распространяется под той же лицензией. Когда появятся свои фото с Кипра, замените файлы в `public/photos/` и данные в `photos`.

Единственное утверждение о законодательстве — луга *Posidonia* как приоритетное местообитание по Annex I Директивы ЕС о местообитаниях. Рядом стоит ссылка на источник: Офис публикаций ЕС.
