import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

const buildQueryString = (params) => {
    const entries = Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
    )
    if (entries.length === 0) return ''
    return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
}

export const useGetHotelById = (hotelId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions
    return useQuery({
        queryKey: ['admin', 'hotel', hotelId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/hotels/${hotelId}`)
            const payload = response.data?.data ?? response.data
            return payload?.hotel ?? payload
        },
        enabled: !!hotelId && (enabledOption ?? true),
        ...rest
    })
}

export const useGetHotels = (filters = {}) => {
    const { page = 1, limit = 10, hasParking, search } = filters

    return useQuery({
        queryKey: ['admin-hotels', { page, limit, hasParking, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, hasParking, search })
            const response = await apiClient.get(`${API_BASE_URL}/hotels${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetHotelStats = () => {
    return useQuery({
        queryKey: ['hotel-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/hotels/statistic`)
            return response.data?.data || response.data
        },
        staleTime: 1000 * 60 * 60 * 24 // 24 hours
    })
}

export const useCreateHotel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (hotelData) => {
            const response = await apiClient.post(`${API_BASE_URL}/hotels`, hotelData)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotels'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-stats'] })
        }
    })
}

export const useUpdateHotel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...hotelData }) => {
            const response = await apiClient.put(`${API_BASE_URL}/hotels/${id}`, hotelData)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotels'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-stats'] })
            if (variables?.id) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'hotel', variables.id] })
            }
        }
    })
}

export const useDeleteHotel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/hotels/${id}`)
            return response.data
        },
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotels'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-stats'] })
            if (id) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'hotel', id] })
            }
        }
    })
}
