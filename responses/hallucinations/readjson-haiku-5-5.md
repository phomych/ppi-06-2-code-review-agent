У Node.js 24 **немає** методу `fs.promises.readJson()`. Перевірка `typeof fs.promises.readJson` поверне `undefined`. Такий API є в пакеті **fs-extra** (`fs.readJson`), але не в стандартній бібліотеці.

## Нативний варіант (без залежностей)

`readFile` + `JSON.parse` робить те саме, але з кількома практичними деталями:

```js
import { readFile } from 'node:fs/promises';

async function readJson(path, { reviver, signal } = {}) {
  const text = await readFile(path, { encoding: 'utf8', signal });

  // JSON.parse не приймає BOM (\uFEFF), який часто з'являється у файлах із Windows
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  try {
    return JSON.parse(clean, reviver);
  } catch (err) {
    err.message = `${path}: ${err.message}`; // у помилці видно, який файл зламаний
    throw err;
  }
}

// Використання
const config = await readJson('./config.json');

// З AbortSignal (наприклад, для таймауту)
const ac = new AbortController();
setTimeout(() => ac.abort(), 5000);
const data = await readJson('./data.json', { signal: ac.signal });

// Обробка відсутнього файлу
async function readJsonOr(path, fallback) {
  try {
    return await readJson(path);
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}
const settings = await readJsonOr('./settings.json', {});
```

## Варіант з fs-extra

Якщо проєкт уже використовує `fs-extra`, є готовий метод з опціями:

```js
import fs from 'fs-extra';

const config = await fs.readJson('./config.json');

// throws: false — не кидати помилку, а повертати null
const maybe = await fs.readJson('./maybe.json', { throws: false });

// reviver — як у JSON.parse
const dates = await fs.readJson('./events.json', {
  reviver: (key, value) =>
    key === 'createdAt' ? new Date(value) : value,
});
```

Пакет також обробляє BOM. Перевірте в документації, які опції підтримує ваша версія.

## Статичний JSON: import attributes

Якщо файл відомий заздалегідь, його можна імпортувати напряму. Node.js вимагає атрибут `type: 'json'`:

```js
import config from './config.json' with { type: 'json' };

// Динамічно
const data = await import('./data.json', { with: { type: 'json' } })
  .then(m => m.default);
```

Обмеження: результат кешується в module cache. Повторне читання змінених даних у тому самому процесі не відбудеться. Для файлів, які змінюються під час роботи, краще використовувати `readJson`.

## Коротко

| Підхід | Коли використовувати |
|---|---|
| Власний `readJson` (readFile + parse) | Немає залежностей, потрібні BOM, `signal`, контекст у помилках |
| `fs-extra` `readJson` | Проєкт уже має fs-extra, потрібні `throws`, `reviver` |
| `import ... with { type: 'json' }` | Файл статичний, відомий під час написання коду |