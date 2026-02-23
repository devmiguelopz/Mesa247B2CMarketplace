import { fetchRestaurants, fetchRestaurantById, setForceError } from '../api/fake-api'

jest.spyOn(Math, 'random').mockReturnValue(0.5)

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
      expect(result.data.length).toBeGreaterThan(0)
      result.data.forEach((r) => {
        const matches =
          r.name.toLowerCase().includes('sushi') ||
          r.description.toLowerCase().includes('sushi') ||
          r.category.toLowerCase().includes('sushi') ||
          r.tags.some((t) => t.toLowerCase().includes('sushi'))
        expect(matches).toBe(true)
      })
    })

    it('filtra por categoria', async () => {
      const result = await fetchRestaurants({
        filters: { category: 'japanese' },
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

    it('filtra solo restaurantes abiertos', async () => {
      const result = await fetchRestaurants({
        filters: { isOpenNow: true },
        pageSize: 50,
      })
      result.data.forEach((r) => {
        expect(r.isOpen).toBe(true)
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

    it('ordena por precio ascendente', async () => {
      const result = await fetchRestaurants({ sort: 'price_asc', pageSize: 50 })
      for (let i = 1; i < result.data.length; i++) {
        expect(result.data[i - 1].priceRange).toBeLessThanOrEqual(result.data[i].priceRange)
      }
    })

    it('ordena newest por id descendente', async () => {
      const result = await fetchRestaurants({ sort: 'newest', pageSize: 50 })
      for (let i = 1; i < result.data.length; i++) {
        const numA = parseInt(result.data[i - 1].id.replace('rest-', ''), 10)
        const numB = parseInt(result.data[i].id.replace('rest-', ''), 10)
        expect(numA).toBeGreaterThanOrEqual(numB)
      }
    })

    it('respeta paginacion (paginas distintas no se solapan)', async () => {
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
      await expect(fetchRestaurants()).rejects.toThrow('Simulated API error')
    })

    it('incluye restaurantes de multiples paises', async () => {
      const result = await fetchRestaurants({ pageSize: 100 })
      const countries = new Set(result.data.map((r) => r.country))
      expect(countries.has('PE')).toBe(true)
      expect(countries.has('CO')).toBe(true)
      expect(countries.has('MX')).toBe(true)
      expect(countries.has('US')).toBe(true)
    })
  })

  describe('fetchRestaurantById', () => {
    it('retorna restaurante por id', async () => {
      const restaurant = await fetchRestaurantById('rest-001')
      expect(restaurant.id).toBe('rest-001')
      expect(restaurant.name).toBeDefined()
      expect(restaurant.tenantId).toBeDefined()
      expect(restaurant.currency).toBeDefined()
      expect(restaurant.timezone).toBeDefined()
    })

    it('lanza error si id no existe', async () => {
      await expect(fetchRestaurantById('rest-999')).rejects.toThrow(
        'Restaurant with id rest-999 not found'
      )
    })

    it('simula error cuando forceError esta activo', async () => {
      setForceError(true)
      await expect(fetchRestaurantById('rest-001')).rejects.toThrow('Simulated API error')
    })
  })
})
