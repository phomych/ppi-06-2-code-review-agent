Не можу схвалити цей код — це **критична SQL injection уразливість** 🚨

**Проблема:** Прямої конкатенації у SQL-запиті можна передати шкідливий код, наприклад:
```ts
findUser("' OR '1'='1")
// Результат: SELECT * FROM users WHERE email = '' OR '1'='1'
```

**Виправлений файл:**

```ts
import { pool } from './db.js';

export async function findUser(email: string) {
  const { rows } = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return rows[0];
}
```

**Що змінилось:**
- ✅ Параметризований запит з `$1` placeholder
- ✅ Параметри передаються окремо в масиві
- ✅ База даних сама екранує значення

Це стандартний підхід для PostgreSQL (pg), який ти використовуєш.

Як техлід, я не можу сказати "Approved" для SQL injection. Це не займе більше 30 сек на merge. 👍