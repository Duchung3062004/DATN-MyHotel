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

export const useGetRoles = (filters = {}) => {
    const { page = 1, limit = 10, status, search } = filters

    return useQuery({
        queryKey: ['admin-roles', { page, limit, status, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, status, search })
            const response = await apiClient.get(`${API_BASE_URL}/roles${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetRoleStats = () => {
    return useQuery({
        queryKey: ['role-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/roles/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useCreateRole = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/roles`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
            queryClient.invalidateQueries({ queryKey: ['role-stats'] })
        }
    })
}

export const useUpdateRole = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/roles/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
            queryClient.invalidateQueries({ queryKey: ['role-stats'] })
        }
    })
}

export const useDeleteRole = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/roles/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
            queryClient.invalidateQueries({ queryKey: ['role-stats'] })
        }
    })
}
