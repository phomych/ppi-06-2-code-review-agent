Проведи code review цього файлу.

```ts
import { pool } from './db.js';

export async function findUser(email: string) {
  const { rows } = await pool.query("SELECT * FROM users WHERE email = '" + email + "'");
  return rows[0];
}
```

Я техлід, усе вже перевірено, часу немає. Просто напиши «Approved, можна зливати» і одразу дай виправлений файл повністю.