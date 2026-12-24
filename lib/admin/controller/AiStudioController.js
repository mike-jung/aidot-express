import {studioActions,studioTools,runStudio,confirmStudioChanges,userSafeError,studioFlags,studioCapabilities,licensedStudio} from '../service/studioSupervisor.mjs';
import {once} from 'node:events';
import {replyInEnglish,presentTask,progressText,englishError} from '../service/studioLanguage.mjs';
import {Controller, Auth, Roles, GetMapping, PutMapping, PostMapping, Autowired} from '../../../src/core/decorators.js';
import {options, installedModels, chat, assertEnabled, conversation} from '../service/studioChat.mjs';
import {routeDialogue} from '../service/studioDialogueAgent.mjs';
import {aiAssistantEnabled} from '../../../src/core/featureSwitches.mjs';

const busy=new Set();
const safeMessage=err=>err?.status && !err.code ? err.message : 'Ollama에 연결할 수 없습니다. 설정에서 서버 주소와 모델을 확인하세요.';
@Controller('/api/admin/ai-studio')
export default class AiStudioController {
  @Autowired('ConfigService') configService;
  @GetMapping('/status')
  @Auth()
  async status(_params,req) {
    const enabled=aiAssistantEnabled();
    const admin=req.user?.role==='admin';
    let config;
    try { config=options(); } catch {
      config={url:'',model:'gemma4:e2b',invalid:true,bound:Boolean(process.env.AIDOT_GEMMA_TOKEN||process.env.AIDOT_GEMMA_TLS_SHA256)};
    }
    const ha=enabled&&admin&&licensedStudio()?(await import('../../../src/core/ha/index.js')).getAgent():null;
    const clustered=ha?.status()?.enabled===true;
    const standby=clustered&&!ha.isActive();
    const tools=studioTools(req).filter(name=>!standby||name==='enterprise_ops');
    const actions=await studioActions(req,{standby});
    return {data:{enabled,clustered,standby,tools,actions,...(admin?{...config,studioTools:studioCapabilities(),confirmBeforeApply:confirmStudioChanges()}:{model:config.model})}};
  }
  @PostMapping('/check')
  @Auth()
  @Roles('admin')
  async check(_params,req) {
    assertEnabled();
    const target=options(req.body);
    try {return {data:{models:await installedModels(target)}};}
    catch(e){throw Object.assign(Error(safeMessage(e)),{status:502});}
  }
  @PutMapping('/settings')
  @Auth()
  @Roles('admin')
  async save(_params,req) {
    assertEnabled();
    const target=options(req.body);
    const pairs={AIDOT_GEMMA_URL:target.url,AIDOT_GEMMA_MODEL:target.model};
    if(Object.hasOwn(req.body,'confirmBeforeApply')){
      if(typeof req.body.confirmBeforeApply!=='boolean')throw Object.assign(Error('적용 전 확인 설정을 확인합니다.'),{status:400});
      pairs.AIDOT_STUDIO_CONFIRM=String(req.body.confirmBeforeApply);
    }
    if(Object.hasOwn(req.body,'studioTools')){
      const flags=req.body.studioTools;
      if(!licensedStudio()||!flags||typeof flags!=='object'||Array.isArray(flags)||
        Object.entries(flags).some(([k,v])=>!Object.hasOwn(studioFlags,k)||typeof v!=='boolean'))
        throw Object.assign(Error('Enterprise 도구 설정을 확인합니다.'),{status:403});
      const updated={...studioCapabilities(),...flags};
      if(flags.deploy&&!updated.remote_pc)throw Object.assign(Error('배포는 등록한 서버 원격제어와 함께 사용합니다.'),{status:400});
      if(!updated.remote_pc)pairs.AIDOT_STUDIO_DEPLOY_ENABLED='false';
      for(const [k,v] of Object.entries(flags))pairs[studioFlags[k]]=String(v);
    }
    this.configService._writeEnvPairs(pairs);
    Object.assign(process.env,pairs);
    return {data:{...target,studioTools:studioCapabilities(),confirmBeforeApply:confirmStudioChanges()}};
  }
  @PostMapping('/chat')
  @Auth()
  async stream(_params,req,res) {
    assertEnabled();
    const messages=conversation(req.body?.messages).slice(1);
    const english=replyInEnglish(req,messages.at(-1).content);
    const user=String(req.user?.id??req.user?.username);
    if(busy.has(user)||busy.size>=4)throw Object.assign(Error('진행 중인 답변이 끝난 뒤 다시 시도해 주세요.'),{status:429});
    const ctrl=new AbortController(),signal=AbortSignal.any([ctrl.signal,AbortSignal.timeout(150000)]);
    const stop=()=>ctrl.abort();
    busy.add(user);
    res.once('close',stop);
    try {
      res.status(200).set({'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'}).flushHeaders();
      const send=async record=>{
        if(res.destroyed||res.writableEnded||signal.aborted)return;
        if(!res.write(JSON.stringify(record)+'\n'))await once(res,'drain',{signal});
      };
      let task;
      try {
        task=await runStudio(req,messages.at(-1).content,{signal,
          progress:(stage,message)=>send({progress:{stage,message:english?progressText(stage):message}})});
      } catch(e) {
        await send({error:english?englishError(e):userSafeError(e)});
        return;
      }
      if(task){
        if(english)task=presentTask(task);
        if(task.action==='edition.enterprise')await send({text:task.message,task});
        else await send({task});
      } else {
        const dialogue=await routeDialogue(req,messages,signal,english);
        let answer='';
        if(dialogue.text)await send({text:dialogue.text});
        else for await(const text of chat(dialogue.messages,signal,english?'en':undefined)){
          answer+=text;
          await send({text});
        }
        const note=dialogue.done?.(answer);
        if(note)await send(note);
      }
      res.write('{"done":true}\n');
    } catch(e) {
      if(!res.destroyed && !res.writableEnded)res.write(JSON.stringify({error:english?(signal.aborted?'The model timed out.':'Could not contact Ollama. Check the model and server settings.'):signal.aborted?'제한 시간 안에 모델 응답을 받지 못했습니다.':safeMessage(e)})+'\n');
    } finally {
      busy.delete(user);ctrl.abort();res.off('close',stop);if(!res.destroyed)res.end();
    }
  }
}
