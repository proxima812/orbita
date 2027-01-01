# Orbita

[Документация](https://proxima812.github.io/orbita/) (на английском) · [Скачать](https://github.com/proxima812/orbita/releases/latest) · [English version](README.md)

Orbita — генератор статических сайтов, написанный на языке [Blood](https://github.com/anomalyco/blood). Он читает компоненты в формате Astro, выполняет их скрипты во время сборки и записывает обычный HTML, который можно выложить на любой хостинг.

> **Альфа-версия.** Orbita работает и проверяется тестами, но формат файлов и настройки ещё могут меняться от версии к версии. Сам Blood его авторы называют pre-alpha. Прежде чем доверять Orbita большой сайт, попробуйте её на маленьком.

Это две небольшие программы: `orbita` собирает сайт, `orbita-pack` — его скрипты. Node.js не нужен, `node_modules` появляется, только если вы берёте пакет из npm, а JavaScript попадает на страницы, только если вы сами его туда добавите.

Компонент — это файл `.ao`. Файлы `.astro` тоже работают.

```astro
---
import { getCollection } from "astro:content";
import Base from "@layouts/Base.ao";

const posts = await getCollection("blog", ({ data }) => !data.draft);
---
<Base title="Блог">
  <ul>
    {posts.map((post) => (
      <li><a href={`/blog/${post.id}/`}>{post.data.title}</a></li>
    ))}
  </ul>
</Base>

<style>
  li { margin-block: 0.5rem; } /* действует только на этот список */
</style>
```

![Сайт документации, собранный на Orbita: слева компонент, справа результат](.github/home.png)

## Как попробовать

В Windows скачайте `orbita-windows-x64.zip` из [последнего релиза](https://github.com/proxima812/orbita/releases/latest) и запустите `orbita.exe`. Если Windows сообщит, что нет `VCRUNTIME140.dll`, установите [среду выполнения Visual C++](https://aka.ms/vs/17/release/vc_redist.x64.exe) от Microsoft. Программа не подписана, поэтому при первом запуске Windows может попросить подтверждение.

Если хотите собрать её сами, понадобятся Blood 0.0.28 и инструменты, которыми он собирает программы: clang, а в Windows ещё и Visual Studio Build Tools.

```sh
git clone https://github.com/proxima812/orbita orbita
cd orbita
blood build orbita.main --release -o orbita    # в Windows: orbita.exe

./orbita new my-site
./orbita dev my-site                 # http://localhost:4321
./orbita build my-site               # результат в my-site/dist
./orbita check my-site               # поиск ошибок, для типов нужен TypeScript
```

Документация в папке [`docs/`](docs/src/content/guide) сама собрана на Orbita. Чтобы читать её в браузере, запустите `./orbita dev docs`.

## Сайты на Orbita

| [![Список велопоездок с профилями высот](docs/public/shots/blog.png)](https://proxima812.github.io/orbita/examples/blog/) | [![Синяя стена скалодрома с цветными зацепками](docs/public/shots/gym.png)](https://proxima812.github.io/orbita/examples/gym/) | [![Таблица Менделеева в четырёх цветах](docs/public/shots/elements.png)](https://proxima812.github.io/orbita/examples/elements/) |
| --- | --- | --- |
| [Блог о велопоездках](examples/blog): Markdown, теги, страницы со старыми записями, RSS | [Скалодром](examples/gym): одна страница из YAML и JSON, два острова | [Таблица Менделеева](examples/elements): 118 страниц из одного файла JSON, с поиском |

Каждый пример можно скопировать и переделать под себя: `./orbita dev examples/gym`.

## Что умеет

- **Компоненты** с параметрами, именованными слотами, динамическими тегами, рекурсией и изолированными стилями
- **Страницы из файлов**, в том числе `!id.ao` и `!!path.ao`: много страниц из одного файла, `getStaticPaths` и `paginate`
- **Коллекции** из Markdown, YAML и JSON с подсветкой кода
- **Острова**: модуль загружается сразу, когда браузер свободен, когда элемент стал виден или по медиазапросу
- **Скрипты на TypeScript**, собранные вместе с файлами проекта и пакетами из npm с помощью [Rolldown](https://rolldown.rs)
- **Типы везде**: подсказки в редакторе для параметров компонентов, настроек и полей коллекций, а `orbita check` проверяет весь сайт
- **Проверка содержимого**: опишите поля коллекции, по строке на каждое, и ошибка остановит сборку
- **Короткие импорты**: `@layouts/Base.ao` из любого места, а при желании и свои имена
- **Лёгкие файлы**: скрипты, стили и страницы сжимаются, а новый CSS переписывается для браузеров постарше
- **Просмотр**, который сам обновляет браузер и показывает ошибку вместе с файлом, строкой и куском кода
- **Поисковики и ИИ-помощники**: заголовки, описания, теги для соцсетей, структурированные данные, карта сайта, `robots.txt` и `llms.txt` без настройки
- **Прочее**: файлы вроде `feed.xml.js`, перенаправления и ресурсы с хешем содержимого в имени

## Чем Orbita не является

Это не порт Astro, и с его авторами проект не связан. Orbita заимствует формат файлов и идею островов и покрывает только часть возможностей Astro. Компоненты React, Vue и Svelte, серверный рендеринг и MDX не поддерживаются. Все известные мне отличия перечислены в [сравнении](docs/src/content/guide/differences.md) (на английском).

## Как это устроено

Скрипты компонентов выполняет небольшой встроенный интерпретатор. Он понимает подмножество JavaScript и пропускает типы TypeScript. Всё, что может понадобиться странице, загружается до её запуска, поэтому во время рендеринга движок не обращается к диску.

| Файл | Что делает |
| --- | --- |
| `engine/lexer.blood`, `parser.blood`, `markup.blood` | Превращают компонент в единое дерево скрипта и разметки |
| `engine/interp.blood`, `builtins.blood`, `dates.blood`, `format.blood`, `regex.blood`, `url.blood` | Выполняют скрипт: значения, функции, строки, списки, даты, `Intl`, регулярные выражения, адреса |
| `engine/render.blood`, `css.blood` | Пишут HTML, заполняют слоты, изолируют стили, расставляют острова |
| `engine/content.blood`, `markdown.blood` | Коллекции, метаданные, Markdown и подсветка кода |
| `engine/seo.blood` | Что страницы сообщают поисковикам, соцсетям и ИИ-помощникам |
| `engine/load.blood`, `settings.blood` | Находит и связывает импорты, читает и проверяет настройки |
| `engine/schema.blood`, `types.blood`, `typings.blood` | Описание коллекций, типы для редакторов, `orbita check` |
| `engine/pack.blood` | Собирает скрипты для сборщика и передаёт ему сайт |
| `engine/site.blood`, `dev.blood`, `main.blood` | Маршруты, сборка, сервер просмотра, командная строка |

В `packer/` лежит `orbita-pack` на Rust. Движок сначала записывает сайт целиком, затем отдаёт его сборщику вместе со списком скриптов и ставит результат на место, только если всё получилось.

## Разработка

```sh
blood check                  # проверка типов
blood test                   # все тесты, нужен clang
blood test --engine vm       # тесты без файлов, работают и без clang
blood lint

cd packer && cargo build --release   # сборщик; положите orbita-pack рядом с orbita
node tests/bundling.mjs ./orbita     # обе программы вместе на настоящем сайте

npm install --no-save typescript
node tests/types.mjs ./orbita        # типы, с настоящим TypeScript
```

Тесты в `tests/` собирают в памяти маленькие сайты целиком и сравнивают результат. Ещё 834 выражения сверяются с ответами Node.js: добавьте своё в `tests/conformance/cases.mjs` и запустите `node tests/conformance/generate.mjs`.

При каждом пуше в `main` запускаются все тесты, собираются `docs/` и `examples/`, проверяются все ссылки в них, и результат публикуется.

## Лицензия

[MIT](LICENSE)
