import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    hotels: [],           // hotels user có quyền vào [{id,name,code}]
    activeCondoId: null,  // id đang chọn
    status: 'idle',
    error: null
}

const condoSlice = createSlice({
    name: 'condo',
    initialState,
    reducers: {
        setCondos: (state, action) => {
            state.hotels = action.payload
            state.status = 'succeeded'
            state.error = null

            // Auto set first condo if no active condo
            if (!state.activeCondoId && action.payload.length > 0) {
                state.activeCondoId = action.payload[0].id
            }
        },
        setActiveCondo: (state, action) => {
            const condoId = action.payload

            // Validate condo exists in user's hotels
            const condoExists = state.hotels.some(condo => condo.id === condoId)
            if (condoExists) {
                state.activeCondoId = condoId
                state.error = null
            } else {
                state.error = 'Condo not found in user permissions'
            }
        },
        clearCondos: (state) => {
            state.hotels = []
            state.activeCondoId = null
            state.status = 'idle'
            state.error = null
        },
        setError: (state, action) => {
            state.error = action.payload
            state.status = 'failed'
        }
    }
})

export const { setCondos, setActiveCondo, clearCondos, setError } = condoSlice.actions

// Selectors
export const selectCondos = (state) => state.condo?.hotels ?? []
export const selectActiveCondoId = (state) => state.condo?.activeCondoId ?? null
export const selectActiveCondo = (state) => {
    const hotels = state.condo?.hotels ?? []
    const activeId = state.condo?.activeCondoId
    return hotels.find(condo => condo.id === activeId) || null
}
export const selectCondoStatus = (state) => state.condo?.status ?? 'idle'
export const selectCondoError = (state) => state.condo?.error ?? null

// Helper selectors
export const selectHasMultipleCondos = (state) => (state.condo?.hotels ?? []).length > 1
export const selectCondoOptions = (state) =>
    (state.condo?.hotels ?? []).map(condo => ({
        value: condo.id,
        label: `${condo.name} (${condo.code})`
    }))

export default condoSlice.reducer
