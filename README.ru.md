# Proximity

[Документация](https://proxima812.github.io/proximity/) (на английском) · [Скачать](https://github.com/proxima812/proximity/releases/latest) · [English version](README.md)

Proximity — генератор статических сайтов, написанный на языке [Blood](https://github.com/anomalyco/blood). Он читает компоненты в формате Astro, выполняет их скрипты во время сборки и записывает обычный HTML, который можно выложить на любой хостинг.

> **Альфа-версия.** Proximity работает и проверяется тестами, но формат файлов и настройки ещё могут меняться от версии к версии. Сам Blood его авторы называют pre-alpha. Прежде чем доверять Proximity большой сайт, попробуйте его на маленьком.

Это две небольшие программы: `proximity` собирает сайт, `proximity-pack` — его скрипты. Node.js не нужен, `node_modules` появляется, только если вы берёте пакет из npm, а JavaScript попадает на страницы, только если вы сами его туда добавите.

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

![Сайт документации, собранный на Proximity: слева компонент, справа результат](.github/home.png)

## Как попробовать

Скачайте архив для своей системы из [последнего релиза](https://github.com/proxima812/proximity/releases/latest) и распакуйте. Обе программы должны лежать в одной папке.

| Система | Архив |
| --- | --- |
| Windows | `proximity-windows-x64.zip` |
| Linux | `proximity-linux-x64.tar.gz`, `proximity-linux-arm64.tar.gz` |
| macOS на Apple silicon | `proximity-macos-arm64.tar.gz` |

Программы не подписаны, поэтому при первом запуске Windows и macOS могут попросить подтверждение. Если Windows сообщит, что нет `VCRUNTIME140.dll`, установите [среду выполнения Visual C++](https://aka.ms/vs/17/release/vc_redist.x64.exe) от Microsoft.

```sh
./proximity new my-site
./proximity dev my-site      # http://localhost:4321
./proximity build my-site    # результат в my-site/dist
./proximity check my-site    # поиск ошибок, для типов нужен TypeScript
```

Чтобы собрать их самому, понадобятся Blood 0.0.28 с инструментами, которыми он собирает программы (clang, а в Windows ещё и Visual Studio Build Tools), и [Rust](https://rustup.rs):

```sh
git clone https://github.com/proxima812/proximity
cd proximity
blood build proximity.main --release -o proximity    # в Windows: proximity.exe
cd packer && cargo build --release                   # затем положите target/release/proximity-pack рядом с proximity
```

Документация в папке [`docs/`](docs/src/content/guide) сама собрана на Proximity. Чтобы читать её в браузере, запустите `./proximity dev docs`.

## Сайты на Proximity

| [![Список велопоездок с профилями высот](docs/public/shots/blog.png)](https://proxima812.github.io/proximity/examples/blog/) | [![Синяя стена скалодрома с цветными зацепками](docs/public/shots/gym.png)](https://proxima812.github.io/proximity/examples/gym/) | [![Таблица Менделеева в четырёх цветах](docs/public/shots/elements.png)](https://proxima812.github.io/proximity/examples/elements/) |
| --- | --- | --- |
| [Блог о велопоездках](examples/blog): Markdown, теги, страницы со старыми записями, RSS | [Скалодром](examples/gym): одна страница из YAML и JSON, два острова | [Таблица Менделеева](examples/elements): 118 страниц из одного файла JSON, с поиском |

Каждый пример можно скопировать и переделать под себя: `./proximity dev examples/gym`.

## Что умеет

- **Компоненты** с параметрами, именованными слотами, динамическими тегами, рекурсией и изолированными стилями
- **Страницы из файлов**, в том числе `!id.ao` и `!!path.ao`: много страниц из одного файла, `getStaticPaths` и `paginate`
- **Коллекции** из Markdown, YAML и JSON с подсветкой кода
- **Острова**: модуль загружается сразу, когда браузер свободен, когда элемент стал виден или по медиазапросу
- **Скрипты на TypeScript**, собранные вместе с файлами проекта и пакетами из npm с помощью [Rolldown](https://rolldown.rs)
- **Типы везде**: подсказки в редакторе для параметров компонентов, настроек и полей коллекций, а `proximity check` проверяет весь сайт
- **Проверка содержимого**: опишите поля коллекции, по строке на каждое, и ошибка остановит сборку
- **Короткие импорты**: `@layouts/Base.ao` из любого места, а при желании и свои имена
- **Лёгкие файлы**: скрипты, стили и страницы сжимаются, а новый CSS переписывается для браузеров постарше
- **Просмотр**, который сам обновляет браузер и показывает ошибку вместе с файлом, строкой и куском кода
- **Поисковики и ИИ-помощники**: заголовки, описания, теги для соцсетей, структурированные данные, карта сайта, `robots.txt` и `llms.txt` без настройки
- **Прочее**: файлы вроде `feed.xml.js`, перенаправления и ресурсы с хешем содержимого в имени

## Чем Proximity не является

Это не порт Astro, и с его авторами проект не связан. Proximity заимствует формат файлов и идею островов и покрывает только часть возможностей Astro. Компоненты React, Vue и Svelte, серверный рендеринг и MDX не поддерживаются. Все известные мне отличия перечислены в [сравнении](docs/src/content/guide/differences.md) (на английском).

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
| `engine/schema.blood`, `types.blood`, `typings.blood` | Описание коллекций, типы для редакторов, `proximity check` |
| `engine/pack.blood` | Собирает скрипты для сборщика и передаёт ему сайт |
| `engine/site.blood`, `dev.blood`, `main.blood` | Маршруты, сборка, сервер просмотра, командная строка |

В `packer/` лежит `proximity-pack` на Rust. Движок сначала записывает сайт целиком, затем отдаёт его сборщику вместе со списком скриптов и ставит результат на место, только если всё получилось.

## Разработка

```sh
blood check               # проверка типов
blood test                # все тесты, нужен clang
blood test --engine vm    # тесты без файлов, работают и без clang
blood lint

cd packer && cargo build --release     # сборщик; положите proximity-pack рядом с proximity
node tests/bundling.mjs ./proximity    # обе программы вместе на настоящем сайте

npm install --no-save typescript
node tests/types.mjs ./proximity    # типы, с настоящим TypeScript
```

Тесты в `tests/` собирают в памяти маленькие сайты целиком и сравнивают результат. Ещё 834 выражения сверяются с ответами Node.js: добавьте своё в `tests/conformance/cases.mjs` и запустите `node tests/conformance/generate.mjs`.

При каждом пуше в `main` запускаются все тесты, собираются `docs/` и `examples/`, проверяются все ссылки в них, и результат публикуется.

## Лицензия

[MIT](LICENSE)
