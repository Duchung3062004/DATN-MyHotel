import { useMutation } from "@tanstack/react-query"
import axios from "axios"

export const login = async (email, password) => {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password })
    return response.data
}

export const googleLogin = async (userId) => {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/google-login`, { userId })
    return response.data
}

export const useRegister = () => {
    const { mutate: register, isPending } = useMutation({
        mutationFn: async (userData) => {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, userData)
            return response.data
        }
    })
    return { register, isPending }
}