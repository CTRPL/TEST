#!/usr/bin/env node
// scripts/find-file.js
// Usage: DATABASE_URL="postgres://..." node scripts/find-file.js 4a7a2b5d

const postgres = require('postgres');

const arg = process.argv[2];
if (!arg) {
  console.error('Usage: node scripts/find-file.js <substring>');
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require', prepare: false });

(async () => {
  try {
    const pattern = `%${arg}%`;

    console.log(`Searching for pattern: ${pattern}`);

    const slots = await sql`SELECT id, module_id, order_index, title, file_url, file_name FROM module_slots WHERE file_url LIKE ${pattern} OR file_name LIKE ${pattern}`;
    console.log('\nmodule_slots results:');
    console.table(slots);

    const mats = await sql`SELECT id, module_id, slot_index, title, file_url, file_name FROM module_materials WHERE file_url LIKE ${pattern} OR file_name LIKE ${pattern}`;
    console.log('\nmodule_materials results:');
    console.table(mats);

    if ((slots.length + mats.length) === 0) {
      console.log('\nNo matches found.');
    }
  } catch (err) {
    console.error('Error querying database:', err.message || err);
    process.exitCode = 2;
  } finally {
    try { await sql.end(); } catch {}
  }
})();
