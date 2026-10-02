import { createSlice } from "@reduxjs/toolkit"


const initialState = {
    user: null,
    token: null,
    refreshToken: null,
    role: null,
    isAuthenticated: false,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            const { user, token, refreshToken } = action.payload || {}
            state.user = user || null
            state.token = token || null
            state.refreshToken = refreshToken || state.refreshToken
            state.role = user?.role?.name || user?.role || null
            state.isAuthenticated = !!token
        },
        setUser: (state, action) => {
            state.user = action.payload
        },
        setToken: (state, action) => {
            state.token = action.payload
            state.isAuthenticated = !!action.payload
        },
        setRefreshToken: (state, action) => {
            state.refreshToken = action.payload
        },
        setActiveRole: (state, action) => {
            state.role = action.payload
        },
        setIsAuthenticated: (state, action) => {
            state.isAuthenticated = action.payload
        },
        logout: (state) => {
            state.user = null
            state.token = null
            state.refreshToken = null
            state.role = null
            state.isAuthenticated = false
        },
    },
})

export const { setCredentials, setUser, setToken, setRefreshToken, setActiveRole, setIsAuthenticated, logout } = authSlice.actions

export const selectUser = (state) => state.auth.user
export const selectToken = (state) => state.auth.token
export const selectRefreshToken = (state) => state.auth.refreshToken
export const selectRole = (state) => state.auth.role
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectRolesForActiveCondo = (state) => {
    const roles = state.auth.user?.roles
    if (Array.isArray(roles) && roles.length) {
        return roles
    }
    return state.auth.role ? [state.auth.role] : []
}

// Backward-compatible selector names
export const getRole = selectRole
export const getIsAuthenticated = selectIsAuthenticated

export default authSlice.reducer