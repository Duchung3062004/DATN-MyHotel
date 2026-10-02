import { useDispatch, useSelector } from 'react-redux'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'
import { setUser, selectUser } from '@store/slices/authSlice'

/**
 * Hook to get user profile data
 */
export const useGetUserProfileQuery = () => {
    const currentUser = useSelector(selectUser)

    return useQuery({
        queryKey: ['user-profile', currentUser?.id],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/users/${currentUser?.id}`)
            return response.data
        },
        enabled: !!currentUser?.id,
        staleTime: 5 * 60 * 1000
    })
}

/**
 * Hook to update user profile
 */
export const useUpdateUserProfileMutation = () => {
    const queryClient = useQueryClient()
    const dispatch = useDispatch()
    const currentUser = useSelector(selectUser)
    return useMutation({
        mutationFn: async (profileData) => {
            const response = await apiClient.put(`${API_BASE_URL}/users/${currentUser?.id}`, profileData)
            return response.data
        },
        onSuccess: (data) => {
            // Update Redux store with new user data
            if (data?.data?.user) {
                dispatch(setUser(data.data.user))
            }
            // Invalidate profile query to refetch fresh data
            queryClient.invalidateQueries({ queryKey: ['user-profile'] })
        }
    })
}

/**
 * Hook to update user avatar
 */
export const useUpdateAvatarMutation = () => {
    const queryClient = useQueryClient()
    const dispatch = useDispatch()

    return useMutation({
        mutationFn: async (file) => {
            const formData = new FormData()
            formData.append('avatar', file)

            const response = await apiClient.post(`${API_BASE_URL}/users/me/avatar`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            return response.data
        },
        onSuccess: (data) => {
            if (data?.data) {
                dispatch(setUser(data.data))
            }
            queryClient.invalidateQueries({ queryKey: ['user-profile'] })
        }
    })
}

/**
 * Hook to change user password
 */
export const useChangePasswordMutation = () => {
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
