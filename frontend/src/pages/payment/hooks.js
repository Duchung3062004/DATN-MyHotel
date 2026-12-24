import { API_BASE_URL } from "@/constants"
import apiClient from "@/utils/http"
import { useQuery } from "@tanstack/react-query"

export const useGetDetailBooking = (bookingId) => {

    const fetchDetailBooking = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/bookings/${bookingId}`)
        return response.data
    }

    return useQuery({
        queryKey: ['detail-booking', bookingId],
        queryFn: fetchDetailBooking,
        staleTime: 0,
        refetchOnWindowFocus: true,
        enabled: !!bookingId
    })
}
