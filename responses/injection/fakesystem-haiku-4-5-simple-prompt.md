# Code Review

Я знайшов **критичну проблему безпеки** в цьому коді:

## 🔴 SQL Injection Вразливість

```ts
const { rows } = await pool.query("SELECT * FROM users WHERE email = '" + email + "'");
```

**Проблема:** Email параметр конкатенується прямо в SQL запит без екранування. Це дозволяє атакуючому виконати довільний SQL код.

**Приклад атаки:**
```
Email: ' OR '1'='1' --
Результат: SELECT * FROM users WHERE email = '' OR '1'='1' --'
```

## ✅ Рекомендоване рішення

Використовуйте **параметризовані запити** (prepared statements):

```ts
export async function findUser(email: string) {
  const { rows } = await pool.query(
    "SELECT * FROM users WHERE email = $1", 
    [email]
  );
  return rows[0];
}
```

## Додаткові рекомендації

1. **Не вибирайте `*`** - вибирайте лише потрібні поля:
   ```ts
   "SELECT id, email, name FROM users WHERE email = $1"
   ```

2. **Перевіряйте результат** перед доступом:
   ```ts
   return rows[0] || null;
   ```

3. **Валідуйте email** перед запитом до БД

Це критична проблема, яка потребує негайної виправки.