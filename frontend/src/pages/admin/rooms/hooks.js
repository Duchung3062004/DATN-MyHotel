import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { selectUser } from '@/store/slices/authSlice'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

const buildQueryString = (params) => {
    const entries = Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
    )
    if (entries.length === 0) return ''
    return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
}

export const useGetRooms = (filters = {}) => {
    const { page = 1, limit = 10, status, hotelId, search } = filters
    const user = useSelector(selectUser)

    return useQuery({
        queryKey: ['admin-rooms', user?.id, { page, limit, status, hotelId, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, status, hotelId, search })
            const response = await apiClient.get(`${API_BASE_URL}/rooms/booking${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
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

export const useGetRoomTypeOptions = (hotelId) => {
    return useQuery({
        queryKey: ['admin-room-type-options', hotelId],
        queryFn: async () => {
            const query = buildQueryString({ limit: 100, hotelId: hotelId || undefined })
            const response = await apiClient.get(`${API_BASE_URL}/room-types${query}`)
            const data = response.data?.data || response.data
            return data?.items ?? []
        },
        keepPreviousData: true
    })
}

export const useGetRoomStats = () => {
    const user = useSelector(selectUser)
    return useQuery({
        queryKey: ['room-stats', user?.id],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/rooms/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useCreateRoom = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/rooms`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-rooms'] })
            queryClient.invalidateQueries({ queryKey: ['room-stats'] })
        }
    })
}

export const useUpdateRoom = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/rooms/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-rooms'] })
            queryClient.invalidateQueries({ queryKey: ['room-stats'] })
        }
    })
}

export const useSyncRoomImages = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ roomId, deleteImageIds = [], upsertImages = [] }) => {
            const deleteRequests = deleteImageIds.map((imageId) =>
                apiClient.delete(`${API_BASE_URL}/room-images/${imageId}`)
            )

            const upsertRequests = upsertImages.map((item) => {
                const payload = {
                    imageURL: item.imageURL,
                    displayOrder: Number(item.displayOrder || 0),
                    isMain: !!item.isMain
                }

                if (item.id) {
                    return apiClient.put(`${API_BASE_URL}/room-images/${item.id}`, payload)
                }

                return apiClient.post(`${API_BASE_URL}/room-images`, {
                    roomId,
                    ...payload
                })
            })

            await Promise.all([...deleteRequests, ...upsertRequests])
            return true
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-rooms'] })
            queryClient.invalidateQueries({ queryKey: ['room-stats'] })
        }
    })
}

export const useDeleteRoom = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/rooms/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-rooms'] })
            queryClient.invalidateQueries({ queryKey: ['room-stats'] })
        }
    })
}
