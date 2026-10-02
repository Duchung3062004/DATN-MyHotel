import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

const buildQueryString = (params) => {
    const entries = Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
    )
    if (entries.length === 0) return ''
    return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
}

export const useGetVoucherById = (voucherId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions
    return useQuery({
        queryKey: ['admin', 'voucher', voucherId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/vouchers/${voucherId}`)
            const payload = response.data?.data ?? response.data
            return payload?.voucher ?? payload
        },
        enabled: !!voucherId && (enabledOption ?? true),
        ...rest
    })
}

export const useGetVouchers = (filters = {}) => {
    const { page = 1, limit = 10, isActive, hotelId, discountType, search, status } = filters

    return useQuery({
        queryKey: [
            'admin',
            'vouchers',
            { page, limit, isActive, hotelId, discountType, search, status }
        ],
        queryFn: async () => {
            const query = buildQueryString({
                page,
                limit,
                isActive,
                hotelId,
                discountType,
                search,
                status
            })
            const response = await apiClient.get(`${API_BASE_URL}/vouchers${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useCreateVoucher = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/vouchers`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] })
        }
    })
}

export const useUpdateVoucher = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/vouchers/${id}`, payload)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] })
            if (variables?.id) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'voucher', variables.id] })
            }
        }
    })
}

export const useDeleteVoucher = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (voucherId) => {
            const response = await apiClient.delete(`${API_BASE_URL}/vouchers/${voucherId}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] })
        }
    })
}