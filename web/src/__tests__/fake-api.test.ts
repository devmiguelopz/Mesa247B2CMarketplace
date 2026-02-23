import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fetchRestaurants, fetchRestaurantBySlug, setForceError } from '@/api/fake-api'

vi.spyOn(Math, 'random').mockReturnValue(0.5)

describe('fake-api', () => {
  beforeEach(() => {
    setForceError(false)
  })

  describe('fetchRestaurants', () => {
    it('retorna respuesta paginada con meta', async () => {
      const result = await fetchRestaurants({ page: 1, pageSize: 5 })
      expect(result.data).toHaveLength(5)
      expect(result.meta.page).toBe(1)
      expect(result.meta.pageSize).toBe(5)
      expect(result.meta.total).toBeGreaterThan(0)
      expect(result.meta.totalPages).toBeGreaterThan(0)
    })

    it('filtra por texto de busqueda', async () => {
      const result = await fetchRestaurants({ q: 'sushi', pageSize: 50 })
      result.data.forEach((r) => {
        const matchesName = r.name.toLowerCase().includes('sushi')
        const matchesDesc = r.description.toLowerCase().includes('sushi')
        const matchesCategory = r.category.toLowerCase().includes('sushi')
        const matchesTags = r.tags.some((t) => t.toLowerCase().includes('sushi'))
        const matchesAddress = r.address.toLowerCase().includes('sushi')
        expect(matchesName || matchesDesc || matchesCategory || matchesTags || matchesAddress).toBe(
          true
        )
      })
    })

    it('filtra por categoria', async () => {
      const result = await fetchRestaurants({
        filters: { category: ['japanese'] },
        pageSize: 50,
      })
      result.data.forEach((r) => {
        expect(r.category).toBe('japanese')
      })
    })

    it('filtra por rating minimo', async () => {
      const result = await fetchRestaurants({
        filters: { minRating: 4.5 },
        pageSize: 50,
      })
      result.data.forEach((r) => {
        expect(r.rating).toBeGreaterThanOrEqual(4.5)
      })
    })

    it('ordena por rating descendente', async () => {
      const result = await fetchRestaurants({ sort: 'rating_desc', pageSize: 50 })
      for (let i = 1; i < result.data.length; i++) {
        expect(result.data[i - 1].rating).toBeGreaterThanOrEqual(result.data[i].rating)
      }
    })

    it('ordena por distancia ascendente', async () => {
      const result = await fetchRestaurants({ sort: 'distance_asc', pageSize: 50 })
      for (let i = 1; i < result.data.length; i++) {
        expect(result.data[i - 1].distance).toBeLessThanOrEqual(result.data[i].distance)
      }
    })

    it('respeta paginacion (page 2)', async () => {
      const page1 = await fetchRestaurants({ page: 1, pageSize: 3 })
      const page2 = await fetchRestaurants({ page: 2, pageSize: 3 })
      const page1Ids = page1.data.map((r) => r.id)
      const page2Ids = page2.data.map((r) => r.id)
      page2Ids.forEach((id) => {
        expect(page1Ids).not.toContain(id)
      })
    })

    it('simula error cuando forceError esta activo', async () => {
      setForceError(true)
      await expect(fetchRestaurants()).rejects.toThrow('API_ERROR')
    })
  })

  describe('fetchRestaurantBySlug', () => {
    it('retorna restaurante por slug', async () => {
      const list = await fetchRestaurants({ pageSize: 1 })
      const slug = list.data[0].slug
      const restaurant = await fetchRestaurantBySlug(slug)
      expect(restaurant.slug).toBe(slug)
      expect(restaurant.name).toBeDefined()
    })

    it('lanza error si slug no existe', async () => {
      await expect(fetchRestaurantBySlug('slug-inexistente-xyz')).rejects.toThrow(
        'Restaurant not found'
      )
    })
  })
})
