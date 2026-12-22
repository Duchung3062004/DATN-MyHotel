import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'
import { invalidateBookingAvailability, isBookingConflictError } from '@utils/bookingAvailability'

export const useGetUnitDetailQuery = (id) => {
    const fetchUnitDetail = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/rooms/${id}`)
        return response.data
    }

    return useQuery({
        queryKey: ['unit-detail', id],
        queryFn: fetchUnitDetail,
        enabled: !!id,
        staleTime: 0,
        refetchOnWindowFocus: true
    })
}

/**
 * Vouchers applicable to booking flow (hotel + user context).
 * GET /vouchers/select?hotelId=&userId=
 */
export const useVouchersSelectQuery = ({ hotelId, userId, enabled = true }) => {
    return useQuery({
        queryKey: ['vouchers', 'select', { hotelId, userId }],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/vouchers/select`, {
                params: { hotelId, userId }
            })

            const raw = response?.data?.data?.vouchers ?? response?.data?.data
            if (Array.isArray(raw)) return raw
            return raw?.items ?? []
        },
        enabled: Boolean(enabled && hotelId && userId),
        staleTime: 60 * 1000
    })
}

export const useCreateBookingMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (bookingData) => {
            const response = await apiClient.post(`${API_BASE_URL}/bookings`, bookingData)
            return response.data
        },
        onSuccess: () => {
            invalidateBookingAvailability(queryClient)
        },
        onError: error => {
            if (isBookingConflictError(error)) invalidateBookingAvailability(queryClient)
        }
    })
}
