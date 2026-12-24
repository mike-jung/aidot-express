// Backward-compatible /api/note-files lab. Its environment settings do not
// affect generated controllers, which each carry an explicit policy.
import {createManagedFiles} from './managedFiles.js';
export const noteFiles=createManagedFiles();
