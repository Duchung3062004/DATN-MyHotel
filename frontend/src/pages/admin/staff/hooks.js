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

export const useGetStaff = (filters = {}) => {
    const { page = 1, limit = 10, position, status, search } = filters

    return useQuery({
        queryKey: ['admin-staff', { page, limit, position, status, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, position, status, search })
            const response = await apiClient.get(`${API_BASE_URL}/staff${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetStaffStats = () => {
    return useQuery({
        queryKey: ['staff-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/staff/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useCreateStaff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/staff`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-staff'] })
            queryClient.invalidateQueries({ queryKey: ['staff-stats'] })
        }
    })
}

export const useUpdateStaff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/staff/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-staff'] })
            queryClient.invalidateQueries({ queryKey: ['staff-stats'] })
        }
    })
}

export const useDeleteStaff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/staff/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-staff'] })
            queryClient.invalidateQueries({ queryKey: ['staff-stats'] })
        }
    })
}
