# express-zod-shield

## Опис

**express-zod-shield** — це middleware для Express.js, який забезпечує валідацію вхідних даних запитів за допомогою **Zod** схем. Пакет дозволяє зробити обробку помилок валідації більш зручною та strukturованою.

## Основні функції та опції

### Основні можливості:
- ✅ Валідація `body`, `query`, `params` та `headers`
- ✅ Автоматична обробка помилок валідації
- ✅ Коротка та зрозуміла синтаксис
- ✅ Типізація TypeScript
- ✅ Кастомні повідомлення про помилки

### Типові опції:
```javascript
shield({
  body: zodSchema,      // валідація тіла запиту
  query: zodSchema,     // валідація query параметрів
  params: zodSchema,    // валідація URL параметрів
  headers: zodSchema,   // валідація заголовків
})
```

## Приклад використання

```javascript
import express from 'express';
import { shield } from 'express-zod-shield';
import { z } from 'zod';

const app = express();
app.use(express.json());

// Визначаємо Zod схеми
const createUserSchema = z.object({
  name: z.string().min(2, 'Ім\'я мінімум 2 символи'),
  email: z.string().email('Невалідний email'),
  age: z.number().int().positive().optional(),
});

const querySchema = z.object({
  limit: z.string().transform(Number).optional(),
  sort: z.enum(['name', 'email', 'date']).optional(),
});

// POST маршрут із валідацією
app.post(
  '/users',
  shield({
    body: createUserSchema,
    query: querySchema,
  }),
  (req, res) => {
    // Дані вже валідовані!
    const { name, email, age } = req.body;
    res.json({ success: true, user: { name, email, age } });
  }
);

// Обробник помилок валідації (обов'язковий)
app.use((err, req, res, next) => {
  if (err.name === 'ZodError') {
    return res.status(400).json({
      errors: err.errors,
    });
  }
  next(err);
});

app.listen(3000, () => console.log('Сервер запущено'));
```

## Більш складний приклад

```javascript
const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  role: z.enum(['user', 'admin']).optional(),
});

const paramsSchema = z.object({
  id: z.string().uuid('Невалідний ID'),
});

app.put(
  '/users/:id',
  shield({
    params: paramsSchema,
    body: updateUserSchema,
  }),
  (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    res.json({ success: true, id, updates });
  }
);
```

## Переваги

- 🛡️ **Безпека** — автоматична валідація усіх вхідних даних
- 📦 **Простота** — декларативний синтаксис
- 🔒 **TypeScript** — повна підтримка типів
- 🎯 **Деталізація** — точні повідомлення про помилки

Цей пакет значно спрощує валідацію в Express додатках порівняно з ручною перевіркою даних.