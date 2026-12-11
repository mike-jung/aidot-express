import {Service} from '../../../src/core/decorators.js';
import jobs from '../../../src/core/backgroundJobs.js';
import db from '../../../src/database/db.js';
import {openDurableQueue} from '../../../src/core/ha/index.js';
@Service('BackgroundJobService')
export default class BackgroundJobService {
 async list(){
   const queue=await openDurableQueue(db);
   const durableQueue=queue ? await queue.counts().catch(()=>({counts:[],lastError:'QUEUE_UNAVAILABLE'})) : null;
   return {jobs:jobs.listJobs(),monitor:jobs.jobsHealth(),durableQueue};
 }
 async history(id,limit){return jobs.jobHistory(id,limit);}
}
