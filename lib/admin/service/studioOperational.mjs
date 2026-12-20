import {diagnostics} from './studioOperationalDiagnostics.mjs';
import {threshold} from './studioOperationalThreshold.mjs';
import {logout} from './studioOperationalSession.mjs';
import {lifecycle} from './studioOperationalBlocklist.mjs';
import {content} from './studioOperationalContent.mjs';

export const actions=Object.freeze([...diagnostics,threshold,logout,...lifecycle,...content]);
