import storage from 'redux-persist/lib/storage'
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { persistReducer, persistStore } from 'redux-persist'
import authReducer from './slices/authSlice'
import uiReducer from './slices/uiSlice'
import condoReducer from './slices/condoSlice'

const persistConfig = {
    whitelist: ['auth', 'ui', 'condo'],
    key: 'root',
    storage: storage,
}

const rootReducer = combineReducers({
    auth: authReducer,
    ui: uiReducer,
    condo: condoReducer,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: false,
    }),
})

export const persistor = persistStore(store)