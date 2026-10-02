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

export const useGetHotelItemsByHotelId = (hotelId, options = {}) => {
    const { enabled: enabledOption, limit: limitOption, ...queryRest } = options
    const limit = limitOption ?? 100
    return useQuery({
        queryKey: ['admin-hotel-items', 'by-hotel', hotelId, limit],
        queryFn: async () => {
            const query = buildQueryString({ hotelId, page: 1, limit })
            const response = await apiClient.get(`${API_BASE_URL}/hotel-items${query}`)
            return response.data?.data || response.data
        },
        enabled: !!hotelId && (enabledOption ?? true),
        ...queryRest
    })
}

export const useGetHotelItems = (filters = {}) => {
    const { page = 1, limit = 10, hotelId, itemType, isActive, search } = filters

    return useQuery({
        queryKey: ['admin-hotel-items', { page, limit, hotelId, itemType, isActive, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, hotelId, itemType, isActive, search })
            const response = await apiClient.get(`${API_BASE_URL}/hotel-items${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetHotelItemStats = () => {
    return useQuery({
        queryKey: ['hotel-item-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/hotel-items/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useGetHotelOptions = () => {
    return useQuery({
        queryKey: ['admin', 'hotels', 'options'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/hotels?limit=100`)
            const data = response.data?.data || response.data
            return data?.items ?? []
        },
        staleTime: 5 * 60 * 1000
    })
}

export const useCreateHotelItem = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/hotel-items`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotel-items'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-item-stats'] })
        }
    })
}

export const useUpdateHotelItem = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/hotel-items/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotel-items'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-item-stats'] })
        }
    })
}

export const useDeleteHotelItem = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/hotel-items/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotel-items'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-item-stats'] })
        }
    })
}
