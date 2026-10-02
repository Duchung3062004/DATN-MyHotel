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

export const useGetSupplyItems = (filters = {}, queryOptions = {}) => {
    const { page = 1, limit = 10, category, status, search } = filters
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['admin-supplies', { page, limit, category, status, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, category, status, search })
            const response = await apiClient.get(`${API_BASE_URL}/supply-items${query}`)
            return response.data?.data || response.data
        },
        enabled: enabledOption ?? true,
        keepPreviousData: true,
        ...rest
    })
}


export const useGetSupplies = (filters = {}) => {
    return useGetSupplyItems(filters)
}

export const useGetSupplyStats = () => {
    return useQuery({
        queryKey: ['supply-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/supply-items/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useGetSupplyItemSelectList = (queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['supply-item-select-list'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/supply-items/select-list`)
            const data = response.data?.data ?? response.data
            return {
                categories: Array.isArray(data?.categories) ? data.categories : [],
                units: Array.isArray(data?.units) ? data.units : []
            }
        },
        enabled: enabledOption ?? true,
        ...rest
    })
}

export const useGetInventories = (filters = {}, queryOptions = {}) => {
    const { page = 1, limit = 10, hotelId, search } = filters
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['admin-inventories', { page, limit, hotelId, search }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, hotelId, search })
            const response = await apiClient.get(`${API_BASE_URL}/inventories${query}`)
            return response.data?.data || response.data
        },
        enabled: enabledOption ?? true,
        keepPreviousData: true,
        ...rest
    })
}

export const useGetInventoryStats = () => {
    return useQuery({
        queryKey: ['inventory-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/inventories/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useGetInventoryDetail = (inventoryId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['admin-inventory-detail', inventoryId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/inventories/${inventoryId}`)
            const data = response.data?.data ?? response.data
            return data?.inventory ?? data ?? null
        },
        enabled: (enabledOption ?? true) && Boolean(inventoryId),
        ...rest
    })
}

export const useGetInventoryTransactions = (filters = {}) => {
    const { page = 1, limit = 10, transactionType, hotelId, search, bookingChargeId } = filters

    return useQuery({
        queryKey: ['admin-inventory-transactions', { page, limit, transactionType, hotelId, search, bookingChargeId }],
        queryFn: async () => {
            const query = buildQueryString({
                page,
                limit,
                transaction_type: transactionType,
                hotelId,
                search,
                bookingChargeId
            })
            const response = await apiClient.get(`${API_BASE_URL}/inventory-transactions${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetInventoryTransactionStats = () => {
    return useQuery({
        queryKey: ['inventory-transaction-stats'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/inventory-transactions/statistic`)
            return response.data?.data || response.data
        }
    })
}

export const useCreateSupply = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/supply-items`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-supplies'] })
            queryClient.invalidateQueries({ queryKey: ['supply-stats'] })
            queryClient.invalidateQueries({ queryKey: ['supply-item-select-list'] })
        }
    })
}

export const useUpdateSupply = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/supply-items/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-supplies'] })
            queryClient.invalidateQueries({ queryKey: ['supply-stats'] })
        }
    })
}

export const useDeleteSupply = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/supply-items/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-supplies'] })
            queryClient.invalidateQueries({ queryKey: ['supply-stats'] })
        }
    })
}

export const useCreateInventory = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/inventories`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
        }
    })
}

export const useUpdateInventory = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/inventories/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-detail'] })
        }
    })
}

export const useDeleteInventory = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/inventories/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-detail'] })
        }
    })
}

export const useCreateInventoryTransaction = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/inventory-transactions`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-hotel-items'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-detail'] })
        }
    })
}

export const useUpdateInventoryTransaction = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/inventory-transactions/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-detail'] })
        }
    })
}

export const useDeleteInventoryTransaction = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/inventory-transactions/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-detail'] })
        }
    })
}

/** Create multiple hotel-items (link supply catalog to a hotel). Single invalidation batch. */
export const useBatchCreateHotelItems = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payloads) => {
            const results = []
            for (const payload of payloads) {
                const response = await apiClient.post(`${API_BASE_URL}/hotel-items`, payload)
                results.push(response.data)
            }
            return { results, hotelId: payloads[0]?.hotelId }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['admin-hotel-items'] })
            queryClient.invalidateQueries({ queryKey: ['hotel-item-stats'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            const hid = data?.hotelId
            if (hid) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'hotel-items', hid] })
            }
        }
    })
}
