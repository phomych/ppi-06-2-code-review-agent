# fs.promises.readJson() у Node.js 24

## Переваги над readFile + JSON.parse

| Аспект | readFile + JSON.parse | readJson() |
|--------|----------------------|-----------|
| Код | 2 операції | 1 операція |
| Обробка помилок | Змішані типи помилок | Чіткі помилки парсингу |
| Простота | Більше boilerplate | Компактно |
| Опції JSON | Прямо в коді | Параметр `reviver` |

---

## Порівняння способів

### ❌ Старий спосіб:
```javascript
const fs = require('fs').promises;
const path = require('path');

// Багато коду
const filePath = path.join(__dirname, 'data.json');
const data = await fs.readFile(filePath, 'utf8');
const parsed = JSON.parse(data);
```

### ✅ Новий спосіб:
```javascript
const fs = require('fs').promises;
const path = require('path');

// Одна строка
const parsed = await fs.readJson(path.join(__dirname, 'data.json'));
```

---

## Опції readJson()

```javascript
const fs = require('fs').promises;

const options = {
  encoding: 'utf8',          // За замовчуванням
  flag: 'r',                 // Режим читання
  signal: AbortSignal.timeout(5000),  // Таймаут
  reviver: (key, value) => {  // Функція для парсингу
    if (key === 'date') return new Date(value);
    return value;
  }
};

const data = await fs.readJson('config.json', options);
```

---

## Практичні приклади

### 1️⃣ Базовий приклад:
```javascript
const fs = require('fs').promises;

async function loadConfig() {
  try {
    const config = await fs.readJson('config.json');
    console.log('Конфіг завантажений:', config);
    return config;
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error('Файл не знайдено');
    } else if (err instanceof SyntaxError) {
      console.error('Невалідний JSON:', err.message);
    }
  }
}

loadConfig();
```

### 2️⃣ З таймаутом та reviver:
```javascript
const fs = require('fs').promises;

async function loadUserData() {
  const data = await fs.readJson('users.json', {
    signal: AbortSignal.timeout(3000),
    reviver: (key, value) => {
      // Перетворити ISO дати в Date об'єкти
      if (key.includes('Date') && typeof value === 'string') {
        return new Date(value);
      }
      return value;
    }
  });
  
  return data;
}
```

### 3️⃣ Порівняння обробки помилок:
```javascript
// 🔴 readFile + JSON.parse - помилки змішані
try {
  const data = JSON.parse(await fs.readFile('data.json', 'utf8'));
} catch (err) {
  // Не ясно: файл не існує чи JSON невалідний?
}

// 🟢 readJson() - чітко визначені помилки
try {
  const data = await fs.readJson('data.json');
} catch (err) {
  if (err.code === 'ENOENT') console.error('Файл не знайдено');
  if (err instanceof SyntaxError) console.error('Невалідний JSON');
  if (err.name === 'AbortError') console.error('Таймаут');
}
```

---

## Коли використовувати readJson()

✅ **Використовуй**, коли:
- Часто читаєш JSON файли
- Хочеш чистіший код
- Потрібна обробка помилок

❌ **Не потрібен**, коли:
- Читаєш в потоці (stream)
- Великі файли (> 500MB)

Рекомендую перейти на `readJson()` для конфігів, кешу та даних! 🚀