import { Controller, GetMapping, Autowired } from '@aidot/core/decorators.js'

@Controller('/api/stock')
export default class StockController {
  @Autowired('StockService') stockService

  @GetMapping('/low')
  async low() {
    return { items: this.stockService.lowStock() }
  }
}
