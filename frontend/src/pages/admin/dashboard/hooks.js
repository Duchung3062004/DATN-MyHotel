import { useQuery } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

export const dashboardQueryKeys = {
    overview: ['admin', 'dashboard', 'overview'],
    revenueChart: ['admin', 'dashboard', 'revenue-chart'],
    bookingStatusChart: ['admin', 'dashboard', 'booking-status-chart'],
    recentBookings: ['admin', 'dashboard', 'recent-bookings'],
    expenseSummary: ['admin', 'dashboard', 'expense-summary'],
    lowInventory: ['admin', 'dashboard', 'low-inventory']
}

export const useDashboardOverview = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.overview,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/overview`)
            return response.data?.data ?? null
        },
        staleTime: 60 * 1000
    })
}

export const useDashboardRevenueChart = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.revenueChart,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/revenue-chart`)
            return response.data?.data ?? null
        },
        staleTime: 60 * 1000
    })
}

export const useDashboardBookingStatusChart = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.bookingStatusChart,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/booking-status-chart`)
            return response.data?.data ?? null
        },
        staleTime: 60 * 1000
    })
}

export const useDashboardRecentBookings = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.recentBookings,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/recent-bookings`)
            const data = response.data?.data
            return {
                items: data?.items ?? []
            }
        },
        staleTime: 60 * 1000
    })
}

export const useDashboardExpenseSummary = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.expenseSummary,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/expense-summary`)
            return response.data?.data ?? null
        },
        staleTime: 60 * 1000
    })
}

export const useDashboardLowInventory = () => {
    return useQuery({
        queryKey: dashboardQueryKeys.lowInventory,
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/dashboard/low-inventory`)
            const data = response.data?.data
            return {
                items: data?.items ?? []
            }
        },
        staleTime: 60 * 1000
    })
}

/**
 * Aggregates loading / error state for the dashboard page.
 */
export const useAdminDashboard = () => {
    const overview = useDashboardOverview()
    const revenueChart = useDashboardRevenueChart()
    const bookingStatusChart = useDashboardBookingStatusChart()
    const recentBookings = useDashboardRecentBookings()
    const expenseSummary = useDashboardExpenseSummary()
    const lowInventory = useDashboardLowInventory()

    const queries = [
        overview,
        revenueChart,
        bookingStatusChart,
        recentBookings,
        expenseSummary,
        lowInventory
    ]

    const isLoading = queries.some((q) => q.isPending)
    const isError = queries.some((q) => q.isError)
    const refetchAll = () => {
        queries.forEach((q) => void q.refetch())
    }

    return {
        overview,
        revenueChart,
        bookingStatusChart,
        recentBookings,
        expenseSummary,
        lowInventory,
        isLoading,
        isError,
        refetchAll
    }
}
