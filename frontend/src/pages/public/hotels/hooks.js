import { useQuery } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

export const useHotelsQuery = (params = {}) => {
  const {
    location,
    minPrice,
    maxPrice,
    rating = [],
    facilities = [],
    page = 1,
    limit = 12,
    sortBy = 'popularity',
  } = params

  const queryString = new URLSearchParams()
  if (location) queryString.set('location', location)
  if (minPrice != null) queryString.set('minPrice', minPrice)
  if (maxPrice != null) queryString.set('maxPrice', maxPrice)
  if (rating.length) queryString.set('rating', rating.join(','))
  if (facilities.length) queryString.set('facilities', facilities.join(','))
  queryString.set('page', page)
  queryString.set('limit', limit)
  if (sortBy) queryString.set('sortBy', sortBy)

  return useQuery({
    queryKey: ['hotels', params],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`${API_BASE_URL}/hotels?${queryString.toString()}`)
        return res.data
      } catch {
        return { data: { items: [], total: 0 } }
      }
    },
  })
}
