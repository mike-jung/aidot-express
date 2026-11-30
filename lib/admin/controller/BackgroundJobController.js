import {Controller,GetMapping,Autowired,Auth,Roles} from '../../../src/core/decorators.js';
@Controller('/api/admin/background-jobs')
export default class BackgroundJobController {
 @Autowired('BackgroundJobService') jobs;
 @GetMapping('/')
 @Auth()
 @Roles('admin')
 async list(){return {data:await this.jobs.list()};}
 @GetMapping('/history')
 @Auth()
 @Roles('admin')
 async history(params){return {data:await this.jobs.history(params.jobId,params.limit)};}
}
