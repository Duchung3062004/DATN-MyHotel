import { useMutation } from "@tanstack/react-query"
import axios from "axios"
import { API_BASE_URL } from '@constants'

export const login = async (email, password) => {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password })
    return response.data
}

export const googleLogin = async (token, refreshToken) => {
    const response = await axios.post(`${API_BASE_URL}/auth/google/success`, { token, refreshToken })
    return response.data
}

export const useRegister = () => {
    const { mutate: register, isPending } = useMutation({
        mutationFn: async (userData) => {
            const response = await axios.post(`${API_BASE_URL}/auth/register`, userData)
            return response.data
        }
    })
    return { register, isPending }
}
