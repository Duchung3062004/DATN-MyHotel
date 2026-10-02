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

export const useGetRoomTypeById = (roomTypeId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions
    return useQuery({
        queryKey: ['admin', 'room-type', roomTypeId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/room-types/${roomTypeId}`)
            const payload = response.data?.data ?? response.data
            return payload?.roomType ?? payload
        },
        enabled: !!roomTypeId && (enabledOption ?? true),
        ...rest
    })
}

export const useGetRoomTypes = (filters = {}) => {
    const { page = 1, limit = 10, hotelId, search } = filters

    return useQuery({
        queryKey: ['admin-room-types', { page, limit, hotelId, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, hotelId, search })
            const response = await apiClient.get(`${API_BASE_URL}/room-types${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetRoomTypeStats = () => {

    return useQuery({
        queryKey: ['room-type-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/room-types/statistic`)
            return response.data?.data || response.data
        },
    })
}
export const useGetHotelOptions = () => {
    return useQuery({
        queryKey: ['admin-hotels-options'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/hotels?limit=100`)
            const data = response.data?.data || response.data
            return data?.items ?? []
        },
        staleTime: 5 * 60 * 1000
    })
}

export const useCreateRoomType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/room-types`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-room-types'] })
            queryClient.invalidateQueries({ queryKey: ['room-type-stats'] })
        }
    })
}

export const useUpdateRoomType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/room-types/${id}`, payload)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin-room-types'] })
            queryClient.invalidateQueries({ queryKey: ['room-type-stats'] })
            if (variables?.id) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'room-type', variables.id] })
            }
        }
    })
}

export const useDeleteRoomType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/room-types/${id}`)
            return response.data
        },
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['admin-room-types'] })
            queryClient.invalidateQueries({ queryKey: ['room-type-stats'] })
            if (id) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'room-type', id] })
            }
        }
    })
}
