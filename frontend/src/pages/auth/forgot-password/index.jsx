import { useState } from 'react'
import { Link } from 'react-router-dom'
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion'
import { Card } from 'antd'
import { FaKey } from 'react-icons/fa'
import { useTranslation } from 'react-i18next'
import Title from 'antd/es/skeleton/Title'
import { ROUTES } from '@constants'
import {
    BackgroundElements,
    ForgotPasswordHeader,
    ForgotPasswordBranding,
    ForgotForm,
    SuccessMessage
} from './components'

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
}

const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            duration: 0.6,
            ease: 'easeOut'
        }
    }
}

export default function ForgotPasswordPage() {
    const { t } = useTranslation()
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isEmailSent, setIsEmailSent] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        setError('')

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false)
            if (email) {
                setIsEmailSent(true)
            } else {
                setError('Vui lòng nhập email hợp lệ')
            }
        }, 2000)
    }

    const handleResendEmail = () => {
        setIsLoading(true)
        setTimeout(() => {
            setIsLoading(false)
            // Handle resend logic here
        }, 1000)
    }

    const handleTryOtherEmail = () => {
        setIsEmailSent(false)
        setEmail('')
        setError('')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
            <BackgroundElements />
            <ForgotPasswordHeader />

            {/* Main Content */}
            <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
                <motion.div
                    className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <ForgotPasswordBranding />

                    {/* Right Side - Forgot Password Form */}
                    <motion.div className="w-full max-w-md mx-auto" variants={itemVariants}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="relative"
                        >
                            <Card className="border-0 shadow-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl">
                                <div className="text-center pb-6">
                                    <motion.div
                                        initial={{ y: -20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ duration: 0.6, delay: 0.6 }}
                                        className="space-y-4"
                                    >
                                        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900 dark:to-red-900 rounded-2xl flex items-center justify-center">
                                            <FaKey className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                                        </div>
                                        <div>
                                            <Title className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {isEmailSent
                                                    ? 'Kiểm tra email của bạn'
                                                    : 'Quên mật khẩu?'}
                                            </Title>
                                            <p className="text-gray-600 dark:text-gray-300 mt-2">
                                                {isEmailSent
                                                    ? 'Chúng tôi đã gửi link khôi phục'
                                                    : 'Nhập email để nhận link khôi phục mật khẩu'}
                                            </p>
                                        </div>
                                    </motion.div>
                                </div>

                                <div className="space-y-6">
                                    <AnimatePresence mode="wait">
                                        {!isEmailSent ? (
                                            <ForgotForm
                                                email={email}
                                                setEmail={setEmail}
                                                error={error}
                                                isLoading={isLoading}
                                                onSubmit={handleSubmit}
                                            />
                                        ) : (
                                            <SuccessMessage
                                                email={email}
                                                isLoading={isLoading}
                                                onResend={handleResendEmail}
                                                onTryOtherEmail={handleTryOtherEmail}
                                            />
                                        )}
                                    </AnimatePresence>

                                    <div className="text-center">
                                        <p className="text-sm text-gray-600 dark:text-gray-300">
                                            Nhớ mật khẩu?{' '}
                                            <Link
                                                to={ROUTES.LOGIN}
                                                className="font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 transition-colors duration-200"
                                            >
                                                Đăng nhập ngay
                                            </Link>
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    )
}
