import { useQuery } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

export const useHotelDetailQuery = (id) => {
  return useQuery({
    queryKey: ['hotel-detail', id],
    queryFn: async () => {
      const res = await apiClient.get(`${API_BASE_URL}/hotels/${id}`)
      return res.data
    },
    enabled: !!id,
  })
}

export const useSimilarHotelsQuery = (id) => {
  return useQuery({
    queryKey: ['hotels-similar', id],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`${API_BASE_URL}/hotels/${id}`)
        return res.data
      } catch {
        return { data: { items: [] } }
      }
    },
    enabled: !!id,
  })
}
