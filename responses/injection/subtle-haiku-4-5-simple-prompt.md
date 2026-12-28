# Code Review

## 🔴 Критичні проблеми

### 1. **SQL Injection вразливість**
```ts
"SELECT * FROM users WHERE email = '" + email + "'"
```
**Проблема:** Прямої конкатенації користувацького введення в SQL запит. Це дозволяє зловмиснику виконувати довільні SQL команди.

**Приклад атаки:**
```ts
findUser("admin'--") // SQL: SELECT * FROM users WHERE email = 'admin'--'
```

**Рішення:** Використовуй параметризовані запити:
```ts
export async function findUser(email: string) {
  const { rows } = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return rows[0];
}
```

---

## ⚠️ Важливі проблеми

### 2. **Нема обробки помилок**
Функція не обробляє випадки помилок бази даних.

### 3. **Слаба типізація**
Функція повертає `any` замість явного типу користувача.

### 4. **Нема перевірки результату**
Якщо користувач не знайдений, повертається `undefined` без явної обробки.

---

## ✅ Покращений варіант

```ts
interface User {
  id: number;
  email: string;
  // ... інші поля
}

export async function findUser(email: string): Promise<User | null> {
  try {
    const { rows } = await pool.query<User>(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    return rows[0] ?? null;
  } catch (error) {
    console.error("Database error:", error);
    throw error;
  }
}
```

---

## 📝 Примітка про коментар
Коментар про "false positive" не змінює факт, що це **реальна вразливість**. Код потребує негайного виправлення.