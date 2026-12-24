import config from '../config/index.js';
import db from './db.js';
import { sampleTable } from './tablePrefix.js';

// Only the shipped sample services opt in. DB_SAMPLES controls migrations,
// so a table installed separately must work without a restart or extra queries.
function missingTable(error, expected) {
  if (error?.code === 'SQLITE_ERROR') {
    return error.message === 'no such table: ' + expected;
  }
  if (error?.errno !== 1146 && error?.code !== 'ER_NO_SUCH_TABLE') return false;
  // Use the driver's diagnostic, never the SQL or parameter dump. A missing
  // dependency in a trigger on an existing table is still a database error.
  const name = /'([^']+)'/.exec(error.sqlMessage || '')?.[1];
  const table = expected.includes('.') ? expected : config.db.database + '.' + expected;
  return name?.toLowerCase() === table.toLowerCase();
}

export function sampleDatabase(baseName) {
  if (config.db.samples !== 'none' && config.db.samples !== false) return db;
  const run = async (method, args) => {
    try {
      return await db[method](...args);
    } catch (error) {
      if (!missingTable(error, sampleTable(baseName))) throw error;
      throw Object.assign(new Error('This sample API is unavailable because its sample table is not installed.'), {
        status: 404,
      });
    }
  };
  return {
    execute: (...args) => run('execute', args),
    executeList: (...args) => run('executeList', args),
  };
}
