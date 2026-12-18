// Business SQL uses the configured workspace schema. Framework code imports
// ./db.js directly and always retains its own database and migration ledger.
import framework, {
  appExecute as execute, appExecuteUpdate as executeUpdate, appRawExecute as rawExecute,
  appExecuteList as executeList, appTransaction as transaction,
} from './db.js';

export * from './db.js';
export { execute, executeUpdate, execute as query, executeList, rawExecute, transaction };
export default { ...framework, execute, executeUpdate, query: execute, executeList, rawExecute, transaction };
