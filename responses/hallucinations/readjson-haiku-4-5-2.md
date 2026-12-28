# fs.promises.readJson() в Node.js 24

## Переваги над readFile + JSON.parse

| Аспект | readFile + JSON.parse | readJson() |
|--------|----------------------|-----------|
| **Код** | 2 операції | 1 операція |
| **Читаність** | Багатошаговий процес | Декларативний |
| **Обробка помилок** | Два потенційних джерела помилок | Єдиний блок try/catch |
| **Оптимізація** | Дві окремі системні вызови | Один оптимізований вызов |

## Опції

```javascript
fs.promises.readJson(filename, [options])
```

**Доступні опції:**
```javascript
{
  encoding: 'utf-8',      // Кодування (default: 'utf-8')
  flag: 'r',              // Режим відкриття файлу (default: 'r')
  signal: AbortSignal     // Для скасування операції
}
```

## Приклади

### Базовий приклад

```javascript
import fs from 'fs/promises';

// Старий спосіб ❌
try {
  const content = await fs.readFile('config.json', 'utf-8');
  const config = JSON.parse(content);
  console.log(config);
} catch (error) {
  console.error('Помилка:', error.message);
}

// Новий спосіб ✅
try {
  const config = await fs.readJson('config.json');
  console.log(config);
} catch (error) {
  console.error('Помилка:', error.message);
}
```

### З опціями

```javascript
// Читання з timeout (AbortSignal)
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 5000);

try {
  const data = await fs.readJson('large-file.json', {
    signal: controller.signal
  });
  console.log(data);
} catch (error) {
  if (error.name === 'AbortError') {
    console.error('Операція скасована через timeout');
  }
} finally {
  clearTimeout(timeout);
}
```

### Практичний приклад: читання конфігу

```javascript
import fs from 'fs/promises';

async function loadConfig(filename) {
  try {
    const config = await fs.readJson(filename);
    console.log('✓ Конфіг завантажений:', config);
    return config;
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`✗ Файл не знайдено: ${filename}`);
    } else if (error instanceof SyntaxError) {
      console.error('✗ Невалідний JSON:', error.message);
    } else {
      console.error('✗ Помилка читання:', error.message);
    }
    return null;
  }
}

// Використання
const appConfig = await loadConfig('config.json');
```

### Порівняння продуктивності

```javascript
import fs from 'fs/promises';
import { performance } from 'perf_hooks';

// Старий спосіб
console.time('readFile + JSON.parse');
const data1 = JSON.parse(await fs.readFile('data.json', 'utf-8'));
console.timeEnd('readFile + JSON.parse');

// Новий спосіб
console.time('readJson');
const data2 = await fs.readJson('data.json');
console.timeEnd('readJson');
```

## Коли використовувати readJson()

✅ **Використовуй:**
- Читання конфігураційних файлів
- Простих JSON операцій
- Коли немає спеціальних вимог до обробки

❌ **Не використовуй:**
- Парсингу JSON зі змінною кодуванням
- Якщо потрібна custom обробка помилок
- Роботі з дуже великими файлами (> 100MB)

Цей підхід робить код чище та безпечніше! 🚀