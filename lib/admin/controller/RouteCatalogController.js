/**
 * RouteCatalogController — 등록된 모든 라우트의 카탈로그 제공.
 *
 *   /api/admin/routes
 *
 * API 테스터 화면에서 검색/선택을 위한 데이터 소스.
 */
import path from 'node:path';
import {
  Controller, GetMapping, Auth, Autowired, Log,
} from '../../../src/core/decorators.js';
import { listAvailableControllers, registeredInputDefinition } from '../../../src/core/controllerLoader.js';
import { routePath } from '../service/routeParameters.js';
import { analyzeInputs } from '../service/inputContract.js';

@Controller('/api/admin/routes')
export default class RouteCatalogController {

  @Log log;
  @Autowired('ControllerMetaService') controllerMetaService;
  @Autowired('SqlMetaService') sqlMetaService;

  /**
   * GET /api/admin/routes
   *
   * 응답 형식:
   *   { data: [
   *       {
   *         controllerName: 'StudentController',
   *         basePath: '/api/students',
   *         file: 'src/controller/StudentController.js',
   *         isAdmin: false,
   *         routes: [
   *           { method: 'GET', path: '/', handler: 'list', fullPath: '/api/students/' },
   *           ...
   *         ]
   *       },
   *       ...
   *     ] }
   */
  @GetMapping('/')
  @Auth()
  async list() {
    const all = await listAvailableControllers();
    const data = all.map((c) => ({
      controllerName: c.name,
      basePath: c.basePath,
      file: c.file,
      // admin 도구 자체의 라우트는 isAdmin: true 로 마킹 (UI 에서 별도 그룹/필터 가능)
      isAdmin: /\/lib\/admin\//.test(c.file) || (c.basePath || '').startsWith('/api/admin'),
      routes: c.routes.map((r) => ({
        method: (r.method || 'get').toUpperCase(),
        path: r.path || '/',
        handler: r.handler,
        fullPath: this._joinPath(c.basePath, r.path || '/'),
      })),
    }));
    // 컨트롤러명 알파벳순
    data.sort((a, b) => a.controllerName.localeCompare(b.controllerName));
    return { data };
  }

  /** 등록된 업무 API만 분석한다. 요청값으로 소스 파일이나 SQL을 지정할 수 없다. */
  @GetMapping('/parameters')
  @Auth()
  async parameters({ method, fullPath }) {
    const empty = { data: { parameters: [] } };
    if (typeof method !== 'string' || typeof fullPath !== 'string' ||
        !/^(GET|POST|PUT|PATCH|DELETE)$/i.test(method) || !fullPath.startsWith('/')) return empty;
    const target = routePath(fullPath);
    for (const controller of await listAvailableControllers()) {
      if (/^\/api\/admin(?:\/|$)/i.test(controller.basePath) ||
          /[\\/]lib[\\/]admin[\\/]/i.test(controller.file)) continue;
      const match = controller.routes.find(r => !r.sse && r.method.toUpperCase() === method.toUpperCase()
        && routePath(this._joinPath(controller.basePath, r.path)) === target);
      if (!match) continue;
      const id = path.parse(controller.file).name;
      let flow;
      try { flow=await this.controllerMetaService.analyzeFlow(id,controller.file); }
      catch (error) {
        if (error.status!==404 && error.code!=='ENOENT') throw error;
      }
      const {parameters}=await analyzeInputs({flow,route:match,fullPath:target,
        sqlMetaService:this.sqlMetaService,...registeredInputDefinition(controller.file,match)});
      return { data: { parameters } };
    }
    return empty;
  }

  _joinPath(base, sub) {
    const a = (base || '').replace(/\/+$/, '');
    const b = (sub || '').replace(/^\/+/, '');
    return '/' + [a, b].filter(Boolean).join('/').replace(/^\/+/, '');
  }
}
