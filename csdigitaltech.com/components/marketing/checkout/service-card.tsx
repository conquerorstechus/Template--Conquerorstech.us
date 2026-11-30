export interface SelectedService {
  id: string
  /** Catalog id used to merge duplicate lines. */
  catalogId?: string
  name: string
  quantity?: string
  basePrice: number
  totalPrice: number
  /** Cart line quantity when the same service is added more than once. */
  lineQty?: number
}
