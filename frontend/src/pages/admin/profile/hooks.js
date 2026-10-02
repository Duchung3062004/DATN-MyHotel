import { useDispatch, useSelector } from 'react-redux'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'
import { setUser, selectUser } from '@store/slices/authSlice'

export const useGetAdminProfileQuery = () => {
    const currentUser = useSelector(selectUser)
    const userId = currentUser?.id

    return useQuery({
        queryKey: ['admin-profile', userId],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/users/${userId}`)
            const payload = response.data?.data ?? response.data
            return payload?.user ?? null
        },
        enabled: !!userId,
        staleTime: 5 * 60 * 1000
    })
}

export const useUpdateAdminProfileMutation = () => {
    const queryClient = useQueryClient()
    const dispatch = useDispatch()
    const currentUser = useSelector(selectUser)
    const userId = currentUser?.id

    return useMutation({
        mutationFn: async (profileData) => {
            const response = await apiClient.put(`${API_BASE_URL}/users/${userId}`, profileData)
            return response.data
        },
        onSuccess: (data) => {
            const next = data?.data?.user
            if (next) {
                dispatch(setUser(next))
            }
            queryClient.invalidateQueries({ queryKey: ['admin-profile', userId] })
            queryClient.invalidateQueries({ queryKey: ['admin-users'] })
        }
    })
}

export const useAdminChangePasswordMutation = () => {
    return useMutation({
        mutationFn: async ({ currentPassword, newPassword }) => {
            const response = await apiClient.put(`${API_BASE_URL}/auth/change-password`, {
                currentPassword,
                newPassword
            })
            return response.data
        }
    })
}
