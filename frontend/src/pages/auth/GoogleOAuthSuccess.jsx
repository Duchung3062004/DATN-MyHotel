import React, { useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Spin } from 'antd'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { setCredentials } from '@store/slices/authSlice'
import { googleLogin } from './hook'
import { ROLE_CODES, ROUTES } from '@constants'
import LoadingBox from '@/components/ui/LoadingBox'

const getPostLoginPath = (user) => {
    const roleName = (user?.role?.name || user?.role || '').toString().toLowerCase()
    if (roleName === ROLE_CODES.ADMIN) return ROUTES.ADMIN_DASHBOARD
    if (roleName === ROLE_CODES.STAFF) return ROUTES.STAFF_DASHBOARD
    return ROUTES.HOME
}

const GoogleOAuthSuccess = () => {
    const { t } = useTranslation()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const ranRef = useRef(false)
    const userId = searchParams.get('userId')

    useEffect(() => {
        if (ranRef.current) return
        ranRef.current = true

        const run = async () => {
            if (!userId) {
                toast.error(t('auth.googleLoginMissingParams'))
                navigate(ROUTES.LOGIN, { replace: true })
                return
            }

            try {
                const raw = await googleLogin(userId)
                const payload = raw?.data?.user ? raw.data : raw?.data ?? raw
                const user = payload?.user
                const token = payload?.accessToken
                const refreshToken = payload?.refreshToken

                if (!user || !token) {
                    throw new Error('Invalid google-login response')
                }

                dispatch(setCredentials({
                    user,
                    token,
                    refreshToken
                }))
                toast.success(t('auth.googleLoginSuccess'))
                navigate(getPostLoginPath(user), { replace: true })
            } catch {
                toast.error(t('auth.googleLoginError'))
                navigate(ROUTES.LOGIN, { replace: true })
            }
        }

        run()
    }, [dispatch, navigate, t, userId])

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center gap-4 bg-white dark:bg-gray-900 px-4">
            <LoadingBox />
        </div>
    )
}

export default GoogleOAuthSuccess
