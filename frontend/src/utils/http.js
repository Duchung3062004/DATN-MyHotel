import axios from 'axios'
import { toast } from 'react-toastify'
import i18n from '@/i18n'
import { API_BASE_URL } from '../constants'
import { logout } from '@/store/slices/authSlice'

// Create axios instance
const apiClient = axios.create({
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Store reference for accessing current state
let store = null

// Flag to track if we're currently refreshing token
let isRefreshing = false
// Queue to store failed requests while refreshing
let failedQueue = []

// Process queued requests after token refresh
const processQueue = (error, token = null) => {
    failedQueue.forEach(({ resolve, reject, config }) => {
        if (error) {
            reject(error)
        } else {
            // Update token in request config and retry
            config.headers.Authorization = `Bearer ${token}`
            resolve(apiClient(config))
        }
    })
    failedQueue = []
}

// Inject store for accessing state in interceptors
export const injectStore = (storeInstance) => {
    store = storeInstance
}

// Request interceptor - add condoId and auth token
apiClient.interceptors.request.use(
    (config) => {
        // Add auth token if available
        const state = store?.getState()
        const token = state?.auth?.token

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Response interceptor - handle errors
apiClient.interceptors.response.use(
    (response) => {
        return response
    },
    async (error) => {
        const { response, config } = error

        if (response) {
            const { status } = response

            switch (status) {
                case 401: {
                    // Unauthorized - try to refresh token
                    const originalRequest = config

                    // Each request can be replayed at most once, including queued requests.
                    if (originalRequest._retried || originalRequest.url?.includes('/auth/refresh')) {
                        // Refresh token failed, logout user
                        if (store) {
                            store.dispatch(logout())
                        }
                        toast.error(i18n.t('common.messages.sessionExpired'))
                        // window.location.href = '/auth/login'
                        return Promise.reject(error)
                    }

                    originalRequest._retried = true
                    // If already refreshing, queue this request
                    if (isRefreshing) {
                        return new Promise((resolve, reject) => {
                            failedQueue.push({ resolve, reject, config: originalRequest })
                        })
                    }

                    // Get refresh token from store
                    const state = store?.getState()
                    const refreshToken = state?.auth?.refreshToken

                    if (!refreshToken) {
                        // No refresh token, logout user
                        if (store) {
                            store.dispatch(logout())
                        }
                        toast.error(i18n.t('common.messages.sessionExpired'))
                        // window.location.href = '/auth/login'
                        return Promise.reject(error)
                    }

                    // Start refreshing
                    isRefreshing = true

                    try {
                        // Call refresh token endpoint
                        const refreshResponse = await axios.post(
                            `${API_BASE_URL}/auth/refresh-token`,
                            { refreshToken },
                            {
                                timeout: 10000,
                                headers: {
                                    'Content-Type': 'application/json'
                                }
                            }
                        )

                        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data || refreshResponse.data
                        if (!accessToken || store?.getState().auth?.refreshToken !== refreshToken) {
                            throw new Error('Session changed during refresh')
                        }

                        // Update tokens in store
                        if (store) {
                            store.dispatch({ type: 'auth/setToken', payload: accessToken })
                            if (newRefreshToken) {
                                store.dispatch({ type: 'auth/setRefreshToken', payload: newRefreshToken })
                            }
                        }

                        // Process queued requests
                        processQueue(null, accessToken)

                        // Retry original request with new token
                        originalRequest.headers.Authorization = `Bearer ${accessToken}`
                        return apiClient(originalRequest)
                    } catch (refreshError) {
                        // Refresh failed, logout user
                        processQueue(refreshError, null)
                        if (store?.getState().auth?.refreshToken === refreshToken) {
                            store.dispatch(logout())
                            toast.error(i18n.t('common.messages.sessionExpired'))
                        }
                        // window.location.href = '/auth/login'
                        return Promise.reject(refreshError)
                    } finally {
                        isRefreshing = false
                    }
                }

                case 403:
                    // Forbidden - insufficient permissions
                    toast.error(i18n.t('common.messages.forbidden'))
                    break

                case 404:
                    // Not found
                    toast.error(i18n.t('common.messages.notFound'))
                    break

                case 422:
                    // Validation error
                    toast.error(i18n.t('common.messages.validationFailed'))
                    break

                case 500:
                    // Server error
                    toast.error(i18n.t('common.messages.serverError'))
                    break

                default:
                // toast.error(i18n.t('common.messages.unknownError'))
            }
        } else if (error.request) {
            // Network error
            toast.error(i18n.t('common.messages.networkError'))
        } else {
            // Other error
            toast.error(i18n.t('common.messages.unknownError'))
        }

        return Promise.reject(error)
    }
)

// Helper functions for common apiClient methods
export default apiClient

// Helper to create query params with condoId
export const createQueryParams = (params = {}) => {
    const state = store?.getState()
    const activeCondoId = state?.condo?.activeCondoId

    return {
        ...params,
        ...(activeCondoId && { condoId: activeCondoId })
    }
}

// Helper to create request body with condoId
export const createRequestBody = (data = {}) => {
    const state = store?.getState()
    const activeCondoId = state?.condo?.activeCondoId

    return {
        ...data,
        ...(activeCondoId && { condoId: activeCondoId })
    }
}
