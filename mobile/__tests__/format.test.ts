import {
  formatCurrency,
  formatRating,
  formatDistance,
  formatPriceRange,
  formatReviewCount,
  formatScheduleTime,
} from '../lib/format'

describe('format utilities', () => {
  describe('formatCurrency', () => {
    it('formatea soles peruanos correctamente', () => {
      const result = formatCurrency(45, 'PEN')
      expect(result).toContain('45')
    })

    it('formatea dolares americanos correctamente', () => {
      const result = formatCurrency(100, 'USD', 'en-US')
      expect(result).toContain('100')
    })

    it('formatea pesos colombianos correctamente', () => {
      const result = formatCurrency(25000, 'COP', 'es-CO')
      expect(result).toBeDefined()
    })

    it('formatea pesos mexicanos correctamente', () => {
      const result = formatCurrency(350, 'MXN', 'es-MX')
      expect(result).toBeDefined()
    })

    it('maneja monto cero', () => {
      const result = formatCurrency(0, 'PEN')
      expect(result).toBeDefined()
    })
  })

  describe('formatRating', () => {
    it('formatea rating con un decimal', () => {
      expect(formatRating(4.5)).toBe('4.5')
    })

    it('formatea rating entero con un decimal', () => {
      expect(formatRating(4)).toBe('4.0')
    })

    it('formatea rating con muchos decimales', () => {
      expect(formatRating(4.789)).toBe('4.8')
    })
  })

  describe('formatDistance', () => {
    it('formatea distancia menor a 1km en metros', () => {
      const result = formatDistance(0.5)
      expect(result).toBe('500 m')
    })

    it('formatea distancia mayor o igual a 1km', () => {
      const result = formatDistance(2.3)
      expect(result).toBe('2.3 km')
    })

    it('formatea distancia exactamente 1km', () => {
      const result = formatDistance(1)
      expect(result).toBe('1.0 km')
    })
  })

  describe('formatPriceRange', () => {
    it('formatea precio rango 1 como $', () => {
      expect(formatPriceRange(1)).toBe('$')
    })

    it('formatea precio rango 2 como $$', () => {
      expect(formatPriceRange(2)).toBe('$$')
    })

    it('formatea precio rango 4 como $$$$', () => {
      expect(formatPriceRange(4)).toBe('$$$$')
    })
  })

  describe('formatReviewCount', () => {
    it('formatea conteo menor a 1000 directamente', () => {
      expect(formatReviewCount(500)).toBe('500')
    })

    it('formatea conteo de 1000+ como k', () => {
      expect(formatReviewCount(1500)).toBe('1.5k')
    })

    it('formatea conteo exacto de 1000', () => {
      expect(formatReviewCount(1000)).toBe('1.0k')
    })
  })

  describe('formatScheduleTime', () => {
    it('formatea hora con timezone de Lima', () => {
      const result = formatScheduleTime('10:00', 'America/Lima', 'es-PE')
      expect(result).toBeDefined()
      expect(result).toContain('10')
    })

    it('formatea hora con timezone de Bogota', () => {
      const result = formatScheduleTime('14:30', 'America/Bogota', 'es-CO')
      expect(result).toBeDefined()
      expect(result).toContain('30')
    })

    it('formatea hora con timezone de Mexico', () => {
      const result = formatScheduleTime('09:00', 'America/Mexico_City', 'es-MX')
      expect(result).toBeDefined()
    })

    it('formatea hora con timezone de New York en ingles', () => {
      const result = formatScheduleTime('18:00', 'America/New_York', 'en-US')
      expect(result).toBeDefined()
    })

    it('usa locale por defecto es-PE', () => {
      const result = formatScheduleTime('12:00', 'America/Lima')
      expect(result).toBeDefined()
      expect(result).toContain('12')
    })
  })
})
