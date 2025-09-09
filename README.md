## Проект

Интерфейс управления данными на Next.js + TypeScript + TailwindCSS в архитектуре Atomic Design. Поддерживает отображение таблиц, сортировку, серверную фильтрацию, редактирование записей в модалке, условную редактируемость и оптимизации ререндеров.

## Запуск

1. Установить зависимости:

```bash
npm i
```

2. Запустить dev-сервер:

```bash
npm run dev
```

3. Открыть `http://localhost:3000`

Сборка/прод:

```bash
npm run build
npm run start
```

## Страницы

- `/products`
- `/price-plans`
- `/pages`

## Архитектура и структура

- `src/app` — страницы и API-роуты
  - `api/list` — список с серверной фильтрацией
  - `api/item` — получение одного элемента по id
  - `api/save` — сохранение данных (атомарная запись JSON)
- `src/components` — универсальные компоненты (DataTable, FiltersBar, EditForm, Modal, Header)
- `src/ui` — базовые атомарные элементы (Button, Input, Checkbox, Select)
- `src/features/*` — конфиги и хуки для сущностей (columns, filters, edit fields, use\*Page)
- `src/templates` — шаблоны страниц (ListTemplate)
- `src/shared` — типы и утилиты: `utils/{object,sort,filter}.ts`
- `src/data/mocks` — мок-данные в JSON

Алиасы:

- `@components/*`, `@ui/*`, `@features/*`, `@shared/*`, `@templates/*`, `@mocks/*`, `@/*`

## Ключевые возможности

- Универсальная таблица `DataTable`:
  - Кастомные колонки, сортировка по колонкам
  - `loading` состояние и заглушка «No data»
  - Кнопка Edit с условной доступностью (`isRowEditable`)
- Фильтрация (серверная):
  - По подстроке (включая вложенные поля)
  - По boolean и диапазонам дат
  - Конфиги фильтров на уровне сущностей (`features/*/config.ts`)
- Редактирование в модалке `Modal` через универсальную форму `EditForm`:
  - Поддержка типов: text, number, boolean, date, select
  - Вложенные пути (`options.amount`) через `setByPath`
  - Условная редактируемость полей (например, `name` редактируется только если `active !== false`)
- Производительность:
  - `React.memo`, `useMemo`, `useCallback`, мемоизированные строки таблицы
  - Отсутствие лишних ререндеров при редактировании одной строки
- Сохранение данных:
  - `POST /api/save` с атомарной заменой JSON (tmp → rename) для устойчивости к HMR

## API

GET `/api/list`
Параметры:

- `target`: `products | pages | price-plans` (обязательно)
- `q`: строка поиска (подстрока по всему объекту)
- `active`: `true|false` (устаревший, оставлен для совместимости)
- `bool`: повторяемый параметр, формат `path:true|false` (пример: `bool=active:true`)
- `dateFrom`: повторяемый, формат `path:ISO` (пример: `dateFrom=createdAt:2024-01-01`)
- `dateTo`: повторяемый, формат `path:ISO`
- (устаревшие) одиночные `dateFrom`/`dateTo` по известным полям сущности

GET `/api/item`
Параметры:

- `target`: как выше
- `id`: число или строка

POST `/api/save`
Тело:

```json
{ "target": "products|pages|price-plans", "data": any }
```

## Конфигурация сущностей

- `features/*/config.ts` определяют:
  - `*_COLUMNS` — колонки таблицы
  - `*_FILTERS` — конфиг панели фильтров
  - `*_EDIT_FIELDS` — список редактируемых полей для модалки
- Поле `active` исключено из редактирования, но остаётся в колонках/фильтрах и влияет на доступность редактирования.

## Ссылки

- ТЗ: https://telegra.ph/Testovoe-zadanie--UI-interfejs-dlya-upravleniya-dannymi-06-23
