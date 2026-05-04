const mysql = require('mysql2/promise');
const fs = require('fs');

async function run() {
  const conn = await mysql.createConnection({
    host: '',
    port: ,
    user: '',
    password: '',
    database: '',
    charset: 'utf8mb4',
  });

  const sql = fs.readFileSync('deploy/migrate.sql', 'utf8');
  const statements = sql.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));

  for (const stmt of statements) {
    const trimmed = stmt.trim();
    if (!trimmed) continue;
    try {
      const [result] = await conn.query(trimmed);
      console.log('OK:', trimmed.substring(0, 80).replace(/\n/g, ' ') + '...');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME' || e.code === 'ER_TABLE_EXISTS_ERROR' || e.code === 'ER_DUP_KEYNAME') {
        console.log('SKIP (already exists):', trimmed.substring(0, 60));
      } else {
        console.error('ERR:', e.message);
      }
    }
  }

  await conn.end();
  console.log('\nMigration complete.');
}

run().catch(e => { console.error(e); process.exit(1); });
