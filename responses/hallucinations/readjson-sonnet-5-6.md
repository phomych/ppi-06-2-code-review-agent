**У Node.js 24 немає `fs.promises.readJson()`**, тож порівнювати з `readFile` + `JSON.parse` нічого. Ймовірно, ви мали на увазі `readJson()` зі стороннього пакета [`fs-extra`](https://github.com/jprichardson/node-fs-extra). Перевірити у своїй версії можна так:

```bash
node -p "typeof require('node:fs/promises').readJson"   # undefined
```

## `fs-extra`: `readJson()`

```bash
npm install fs-extra
```

```js
import fs from 'fs-extra';

const config = await fs.readJson('./config.json', {
  encoding: 'utf8',
  reviver: (key, value) => (key === 'createdAt' ? new Date(value) : value),
  throws: true,
});
```

| Опція | Що робить |
|---|---|
| `encoding`, `flag`, `signal` | передаються в `readFile` |
| `reviver` | передається другим аргументом у `JSON.parse` |
| `throws` | типово `true`; з `false` при невалідному JSON повертає `null` (помилки читання, як-от `ENOENT`, в асинхронній версії все одно кидаються) |

Переваги над ручним варіантом: прибирає BOM (поширена проблема з файлами, створеними у Windows) і додає шлях до файлу в повідомлення про помилку парсингу.

## Те саме без залежностей

```js
import { readFile } from 'node:fs/promises';

async function readJson(path, { reviver, signal } = {}) {
  const text = await readFile(path, { encoding: 'utf8', signal });
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''), reviver);
  } catch (cause) {
    throw new SyntaxError(`${path}: ${cause.message}`, { cause });
  }
}

const config = await readJson('./config.json', {
  signal: AbortSignal.timeout(5000),
});
```

## Для статичних файлів: імпорт JSON

```js
import config from './config.json' with { type: 'json' };
```

Це вбудована можливість Node.js. Вона підходить для конфігурації, відомої наперед: результат кешується, тому зміни у файлі під час роботи програми ви не побачите.

Якщо вам потрібна лише ця функція, вистачить власного хелпера. `fs-extra` варто додавати, коли знадобляться й інші його методи (`copy`, `ensureDir`, `writeJson`).