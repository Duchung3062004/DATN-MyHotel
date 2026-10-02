import { LOCALES, THEMES } from "@constants";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    theme: THEMES.DARK,
    locale: LOCALES.VI,
    isSidebarOpen: true,
}

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setTheme: (state, action) => {
            state.theme = action.payload
        },
        toggleTheme: (state) => {
            state.theme = state.theme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK
        },
        setLocale: (state, action) => {
            state.locale = action.payload
        },
        setIsSidebarOpen: (state, action) => {
            state.isSidebarOpen = action.payload
        },
    },
})

export const { setTheme, toggleTheme, setLocale, setIsSidebarOpen } = uiSlice.actions

// Selectors
export const getTheme = (state) => state.ui.theme
export const getLocale = (state) => state.ui.locale
export const getIsSidebarOpen = (state) => state.ui.isSidebarOpen

export default uiSlice.reducer