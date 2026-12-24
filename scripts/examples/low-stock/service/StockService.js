import { Service } from '@aidot/core/decorators.js'

const inventory = [
  { sku: 'tea',   stock: 2, min: 5 },
  { sku: 'coffee', stock: 5, min: 5 },
  { sku: 'rice',   stock: 8, min: 5 }
]

@Service('StockService')
export default class StockService {
  lowStock() {
    return inventory.filter(item => item.stock < item.min)
  }
}
