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

export const useGetUsers = (filters = {}) => {
    const { page = 1, limit = 100, role, status, search } = filters

    return useQuery({
        queryKey: ['admin-users', { page, limit, role, status, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, role_id: role, status, search })
            const response = await apiClient.get(`${API_BASE_URL}/users${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetUserStats = () => {
    return useQuery({
        queryKey: ['user-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/users/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useCreateUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/users`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] })
            queryClient.invalidateQueries({ queryKey: ['user-stats'] })
        }
    })
}

export const useUpdateUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/users/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] })
            queryClient.invalidateQueries({ queryKey: ['user-stats'] })
        }
    })
}

export const useDeleteUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/users/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] })
            queryClient.invalidateQueries({ queryKey: ['user-stats'] })
        }
    })
}

export const useGetUserRoles = () => {
    return useQuery({
        queryKey: ['user-roles'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/roles`)
            return response.data?.data || response.data
        }
    })
}