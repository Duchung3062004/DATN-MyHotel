import { useQuery } from "@tanstack/react-query"
import { API_BASE_URL } from "@constants"
import apiClient from "@utils/http"
import { roomSearchParams } from '@utils/bookingAvailability'

const buildQueryString = (params = {}) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && value !== 'all') {
            searchParams.append(key, value)
        }
    })
    return searchParams.toString()
}

export const useStatUnits = () => {

    const fetchStatUnits = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/rooms?limit=1`)
        return response.data
    }

    return useQuery({
        queryKey: ['stat-rooms'],
        queryFn: fetchStatUnits,
        refetchOnWindowFocus: false
    })
}

export const useStatAvailableUnits = () => {
    const fetchStatAvailableUnits = async () => {

        const response = await apiClient.get(`${API_BASE_URL}/rooms?limit=1&status=AVAILABLE`)
        return response.data
    }

    return useQuery({
        queryKey: ['stat-available-rooms'],
        queryFn: fetchStatAvailableUnits,
        refetchOnWindowFocus: false
    })
}

export const useStatCondos = () => {

    const fetchStatusCondos = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/hotels?limit=1`)
        return response.data
    }

    return useQuery({
        queryKey: ['stat-hotels'],
        queryFn: fetchStatusCondos,
        refetchOnWindowFocus: false
    })
}

export const useUnits = (filters = {}) => {

    const fetchUnits = async () => {
        const queryString = buildQueryString(roomSearchParams(filters))
        const response = await apiClient.get(`${API_BASE_URL}/rooms?${queryString}`)
        return response.data
    }

    return useQuery({
        queryKey: ['rooms', filters],
        queryFn: fetchUnits,
        staleTime: 0,
        refetchOnWindowFocus: true
    })
}

export const useAvailableUnits = (params = {}) => {
    const fetchAvailableUnits = async () => {
        const queryString = buildQueryString({
            page: params.page || 1,
            limit: params.limit || 20,
            status: 'AVAILABLE',
            ...roomSearchParams(params)
        })
        const response = await apiClient.get(`${API_BASE_URL}/rooms?${queryString}`)
        return response.data
    }

    return useQuery({
        queryKey: ['available-rooms', params],
        queryFn: fetchAvailableUnits,
        staleTime: 0,
        refetchOnWindowFocus: true
    })
}

export const useCondos = () => {

    const fetchCondos = async () => {
        const response = await apiClient.get(`${API_BASE_URL}/hotels`)
        return response.data
    }

    return useQuery({
        queryKey: ['hotels'],
        queryFn: fetchCondos,
        refetchOnWindowFocus: false
    })
}
