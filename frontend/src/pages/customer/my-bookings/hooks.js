import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'
import { selectUser } from '../../../store/slices/authSlice'
import { useSelector } from 'react-redux'
import { invalidateBookingAvailability } from '@utils/bookingAvailability'

export const useGetBookingsQuery = () => {
    const userData = useSelector(selectUser)

    const fetchBookings = async () => {
        const fetchPage = async page => (await apiClient.get(`${API_BASE_URL}/bookings`, {
            params: { customerId: userData.id, page, limit: 100 }
        })).data
        const response = await fetchPage(1)
        const pages = response.data?.pagination?.totalPages ?? 1
        for (let page = 2; page <= pages; page++) {
            const next = await fetchPage(page)
            response.data.items.push(...next.data.items)
        }
        return response
    }

    return useQuery({
        queryKey: ['bookings', userData?.id],
        queryFn: fetchBookings,
        enabled: !!userData?.id
    })
}

export const useGetBookingByIdQuery = (bookingId) => {
    const fetchBooking = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/bookings/${bookingId}`)
        return response.data
    }

    return useQuery({
        queryKey: ['booking', bookingId],
        queryFn: fetchBooking,
        enabled: !!bookingId
    })
}

export const useCancelBookingMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (bookingId) => {
            const response = await apiClient.put(`${API_BASE_URL}/bookings/${bookingId}`, {
                status: 'CANCELLED'
            })
            return response.data
        },
        onSuccess: () => {
            invalidateBookingAvailability(queryClient)
        }
    })
}

export const useUpdateBookingMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ bookingId, data }) => {
            const response = await apiClient.put(`${API_BASE_URL}/bookings/${bookingId}`, data)
            return response.data
        },
        onSuccess: () => {
            invalidateBookingAvailability(queryClient)
        }
    })
}

export const useGetReviewByBookingQuery = (bookingId) => {
    const fetchReviewByBooking = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/reviews?bookingId=${bookingId}`)
        const payload = response?.data?.data || response?.data

        if (Array.isArray(payload?.items)) return payload.items[0] || null
        if (Array.isArray(payload)) return payload[0] || null
        if (Array.isArray(payload?.reviews)) return payload.reviews[0] || null

        return payload?.review || payload || null
    }

    return useQuery({
        queryKey: ['booking-review', bookingId],
        queryFn: fetchReviewByBooking,
        enabled: !!bookingId
    })
}

export const useCreateReviewMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiClient.post(`${API_BASE_URL}/reviews`, payload)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['booking-review', variables?.bookingId] })
            queryClient.invalidateQueries({ queryKey: ['bookings'] })
            queryClient.invalidateQueries({ queryKey: ['booking'] })
        }
    })
}

export const useUpdateReviewMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ reviewId, data }) => {
            const response = await apiClient.put(`${API_BASE_URL}/reviews/${reviewId}`, data)
            return response.data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['booking-review', variables?.data?.bookingId] })
            queryClient.invalidateQueries({ queryKey: ['bookings'] })
            queryClient.invalidateQueries({ queryKey: ['booking'] })
        }
    })
}
