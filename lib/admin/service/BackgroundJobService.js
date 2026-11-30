import {Service} from '../../../src/core/decorators.js';
import jobs from '../../../src/core/backgroundJobs.js';
@Service('BackgroundJobService')
export default class BackgroundJobService {
 async list(){return {jobs:jobs.listJobs(),monitor:jobs.jobsHealth()};}
 async history(id,limit){return jobs.jobHistory(id,limit);}
}
