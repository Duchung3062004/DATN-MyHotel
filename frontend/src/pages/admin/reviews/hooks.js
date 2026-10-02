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

export const useGetReviews = (filters = {}) => {
    const { page = 1, limit = 10, hotelId, rating, search } = filters

    return useQuery({
        queryKey: ['admin-reviews', { page, limit, hotelId, rating, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, hotelId, rating, search })
            const response = await apiClient.get(`${API_BASE_URL}/reviews${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetReviewStats = () => {

    return useQuery({
        queryKey: ['review-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/reviews/statistic`)
            return response.data?.data || response.data
        },
        staleTime: 1000 * 60 * 60 * 24 // 24 hours
    })
}
export const useCreateReview = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/reviews`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
            queryClient.invalidateQueries({ queryKey: ['review-stats'] })
        }
    })
}

export const useUpdateReview = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/reviews/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
            queryClient.invalidateQueries({ queryKey: ['review-stats'] })
        }
    })
}

export const useDeleteReview = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/reviews/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
            queryClient.invalidateQueries({ queryKey: ['review-stats'] })
        }
    })
}
