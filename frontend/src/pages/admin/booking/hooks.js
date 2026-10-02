import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'
import { selectUser } from '@/store/slices/authSlice'
import { useSelector } from 'react-redux'

const buildQueryString = (params) => {
    const entries = Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
    )
    if (entries.length === 0) return ''
    return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
}

export const useGetBookingById = (bookingId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions
    return useQuery({
        queryKey: ['admin', 'booking', bookingId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/bookings/${bookingId}`)
            const payload = response.data?.data ?? response.data
            return payload?.booking ?? payload
        },
        enabled: !!bookingId && (enabledOption ?? true),
        ...rest
    })
}

export const useGetBookings = (filters = {}) => {
    const { page = 1, limit = 10, status, hotelId, search, startDate, endDate } = filters

    return useQuery({
        queryKey: ['admin', 'bookings', { page, limit, status, hotelId, search, startDate, endDate }],
        queryFn: async () => {
            const query = buildQueryString({ page, limit, status, hotelId, search, startDate, endDate })
            const response = await apiClient.get(`${API_BASE_URL}/bookings${query}`)
            return response.data?.data || response.data
        },
        keepPreviousData: true
    })
}

export const useGetCurrentUserDetail = (userId, queryOptions = {}) => {
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['admin', 'user-detail', userId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/users/${userId}`)
            const payload = response.data?.data ?? response.data
            return payload?.user ?? payload
        },
        enabled: !!userId && (enabledOption ?? true),
        staleTime: 5 * 60 * 1000,
        ...rest
    })
}

export const useGetRoomsForBooking = (filters = {}, queryOptions = {}) => {
    const {
        hotelId,
        page = 1,
        limit = 10,
        floor,
        capacity,
        bedSingle,
        bedDouble,
        checkinDate,
        checkoutDate
    } = filters
    const { enabled: enabledOption, ...rest } = queryOptions

    return useQuery({
        queryKey: ['admin', 'rooms-booking', { hotelId, page, limit, floor, capacity, bedSingle, bedDouble, checkinDate, checkoutDate }],
        queryFn: async () => {
            const query = buildQueryString({
                hotelId,
                page,
                limit,
                floor,
                capacity,
                bedSingle,
                bedDouble,
                checkinDate,
                checkoutDate
            })
            const response = await apiClient.get(`${API_BASE_URL}/rooms/booking${query}`)
            return response.data?.data || response.data
        },
        enabled: !!hotelId && (enabledOption ?? true),
        keepPreviousData: true,
        ...rest
    })
}

export const useCreateBooking = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/bookings`, payload)
            await apiClient.put(`${API_BASE_URL}/rooms/${payload.roomId}`, {
                status: 'BOOKED'
            })
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
        }
    })
}

export const useUpdateBooking = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const response = await apiClient.put(`${API_BASE_URL}/bookings/${id}`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
        }
    })
}

export const useDeleteBooking = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id) => {
            const response = await apiClient.delete(`${API_BASE_URL}/bookings/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
        }
    })
}

export const useQuickConfirmBooking = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, status }) => {
            const response = await apiClient.put(`${API_BASE_URL}/bookings/${id}`, {
                status
            })
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
        }
    })
}

export const useRecordBookingPayment = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            id,
            amount,
            method = 'CASH',
            status = 'SUCCESS',
            type = 'CHARGE',
            gatewayTransactionId = null,
            transactionRef = null,
            paidAt = new Date().toISOString()
        }) => {
            const paymentPayload = {
                amount: Number(amount),
                method,
                type,
                gatewayTransactionId,
                transactionRef,
                paidAt,
                bookingId: id
            }
            await apiClient.post(`${API_BASE_URL}/payments`, paymentPayload)

            const response = await apiClient.put(`${API_BASE_URL}/bookings/${id}`, {
                paidAt,
                payment_status: status,
                payment_amount: Number(amount),
                payment_method: method,
                payment_time: paidAt
            })
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
            queryClient.invalidateQueries({ queryKey: ['admin', 'booking'] })
        }
    })
}

export const useCreateBookingOrders = () => {
    const queryClient = useQueryClient()
    const userData = useSelector(selectUser)

    return useMutation({
        mutationFn: async ({ bookingId, items }) => {
            const tasks = items.map((item) => {
                const body = {
                    bookingId,
                    hotelItemId: item.hotelItemId,
                    quantity: Number(item.quantity),
                    staffId: userData?.id || undefined
                }
                if (item.supplyItemId) {
                    body.supplyItemId = item.supplyItemId
                }
                return apiClient.post(`${API_BASE_URL}/booking-charges`, body)
            })
            const responses = await Promise.all(tasks)
            return responses.map((res) => res.data)
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            if (variables?.bookingId) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'booking', variables.bookingId] })
            }
        }
    })
}

export const useUpdateBookingChargeMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ chargeId, quantity }) => {
            const response = await apiClient.put(`${API_BASE_URL}/booking-charges/${chargeId}`, {
                quantity: Number(quantity)
            })
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            if (variables?.bookingId) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'booking', variables.bookingId] })
            }
        }
    })
}

export const useDeleteBookingChargeMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ chargeId }) => {
            const response = await apiClient.delete(`${API_BASE_URL}/booking-charges/${chargeId}`)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventory-transactions'] })
            queryClient.invalidateQueries({ queryKey: ['admin-inventories'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-transaction-stats'] })
            queryClient.invalidateQueries({ queryKey: ['inventory-stats'] })
            if (variables?.bookingId) {
                queryClient.invalidateQueries({ queryKey: ['admin', 'booking', variables.bookingId] })
            }
        }
    })
}

export const useCreateCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/auth/register`, payload)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
        }
    })
}

export const useGetHotelItems = (hotelId) => {

    const fetch = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/hotel-items?hotelId=${hotelId}&limit=100&isActive=true`)
        return response.data?.data || response.data
    }

    return useQuery({
        queryKey: ['admin', 'hotel-items', hotelId],
        queryFn: fetch,
        enabled: !!hotelId
    })
}