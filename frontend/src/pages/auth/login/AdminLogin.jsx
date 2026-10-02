import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, Input, Button, Checkbox } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { FaUserShield, FaShieldAlt, FaLock, FaCrown, FaServer } from 'react-icons/fa'
import { MdAdminPanelSettings, MdSecurity, MdVerifiedUser } from 'react-icons/md'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { login } from '../hook'
import { toast } from 'react-toastify'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import ThemeToggle from '../../../components/ui/ThemeToggle'
import { useDispatch } from 'react-redux'
import { setCredentials } from '@store/slices/authSlice'

const AdminLogin = () => {
    const { t } = useTranslation()
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(false)

    const validationSchema = Yup.object({
        email: Yup.string()
            .email(t('forms.invalidEmail'))
            .required(t('forms.required')),
        password: Yup.string()
            .min(6, t('forms.passwordTooShort'))
            .required(t('forms.required'))
    })

    const handleSubmit = async (values) => {
        setLoading(true)
        try {
            const response = await login(values.email, values.password)
            if (response.data.user.role.name.toLowerCase() === 'admin') {
                // Dispatch credentials to Redux store
                dispatch(setCredentials({
                    user: response.data.user,
                    token: response.data.accessToken,
                    refreshToken: response.data.refreshToken
                }))
                toast.success(t('auth.loginSuccess'))
            } else {
                toast.error(t('auth.authorizationError'))
            }
        } catch {
            toast.error(t('auth.loginError'))
        } finally {
            setLoading(false)
        }
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                delayChildren: 0.2,
                staggerChildren: 0.1
            }
        }
    }

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: 'spring',
                stiffness: 100
            }
        }
    }

    const floatingVariants = {
        animate: {
            y: [-15, 15, -15],
            transition: {
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut'
            }
        }
    }

    const pulseVariants = {
        animate: {
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.6, 0.4],
            transition: {
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut'
            }
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-linear-to-br from-red-50 via-orange-50 to-amber-50 dark:from-gray-900 dark:via-red-900 dark:to-orange-900">
            {/* Language and Theme Toggles */}
            <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <ThemeToggle />
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <LanguageToggle />
                </motion.div>
            </div>

            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div
                    variants={pulseVariants}
                    animate="animate"
                    className="absolute -top-40 -left-40 w-80 h-80 bg-red-400 dark:bg-red-600 rounded-full blur-3xl"
                />
                <motion.div
                    variants={pulseVariants}
                    animate="animate"
                    style={{ animationDelay: '1s' }}
                    className="absolute -bottom-40 -right-40 w-80 h-80 bg-orange-400 dark:bg-orange-600 rounded-full blur-3xl"
                />
                <motion.div
                    variants={pulseVariants}
                    animate="animate"
                    style={{ animationDelay: '2s' }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-300 dark:bg-amber-600 rounded-full blur-3xl opacity-30"
                />
            </div>

            {/* Floating Icons */}
            <motion.div
                variants={floatingVariants}
                animate="animate"
                className="absolute top-20 left-20 text-red-400 dark:text-red-300 opacity-20"
            >
                <FaUserShield size={70} />
            </motion.div>
            <motion.div
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '1s' }}
                className="absolute bottom-20 right-20 text-orange-400 dark:text-orange-300 opacity-20"
            >
                <MdSecurity size={70} />
            </motion.div>
            <motion.div
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '2s' }}
                className="absolute top-40 right-40 text-amber-400 dark:text-amber-300 opacity-20"
            >
                <FaCrown size={60} />
            </motion.div>

            {/* Main Content */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full max-w-6xl mx-auto px-4 z-10"
            >
                <div className="grid md:grid-cols-2 gap-8 items-center">
                    {/* Left Side - Branding */}
                    <motion.div variants={itemVariants} className="hidden md:block">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="text-center"
                        >
                            <motion.div
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                transition={{ type: 'spring', stiffness: 300 }}
                                className="inline-block mb-8"
                            >
                                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-red-500 via-orange-500 to-amber-600 rounded-3xl flex items-center justify-center shadow-2xl">
                                    <FaUserShield className="text-white text-6xl" />
                                </div>
                            </motion.div>

                            <motion.h1
                                variants={itemVariants}
                                className="text-5xl font-bold bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 bg-clip-text text-transparent mb-4"
                            >
                                {t('auth.adminPortal')}
                            </motion.h1>

                            <motion.p
                                variants={itemVariants}
                                className="text-xl text-gray-600 dark:text-gray-300 mb-8"
                            >
                                {t('auth.adminLoginSubtitle')}
                            </motion.p>

                            {/* Admin Features */}
                            <motion.div variants={itemVariants} className="space-y-4 text-left max-w-md mx-auto">
                                {[
                                    { icon: <FaCrown />, text: t('auth.adminFeature1'), desc: t('auth.adminFeature1Desc') },
                                    { icon: <FaServer />, text: t('auth.adminFeature2'), desc: t('auth.adminFeature2Desc') },
                                    { icon: <MdVerifiedUser />, text: t('auth.adminFeature3'), desc: t('auth.adminFeature3Desc') }
                                ].map((feature, index) => (
                                    <motion.div
                                        key={index}
                                        whileHover={{ x: 10, scale: 1.02 }}
                                        className="flex items-start gap-4 p-4 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-lg"
                                    >
                                        <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-lg">
                                            <span className="text-xl">{feature.icon}</span>
                                        </div>
                                        <div className="flex-1">
                                            <span className="block text-gray-800 dark:text-gray-200 font-bold text-base">
                                                {feature.text}
                                            </span>
                                            <span className="block text-gray-600 dark:text-gray-400 text-sm mt-1">
                                                {feature.desc}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Security Badge */}
                            <motion.div
                                variants={itemVariants}
                                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full font-semibold shadow-lg"
                            >
                                <MdAdminPanelSettings className="text-2xl" />
                                <span>Administrator Access</span>
                            </motion.div>
                        </motion.div>
                    </motion.div>

                    {/* Right Side - Login Form */}
                    <motion.div variants={itemVariants}>
                        <motion.div
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.6 }}
                            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-red-200/50 dark:border-red-700/50"
                        >
                            {/* Header */}
                            <motion.div
                                variants={itemVariants}
                                className="text-center mb-8"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                                    className="inline-block mb-4"
                                >
                                    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-red-500 via-orange-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg">
                                        <FaShieldAlt className="text-white text-3xl" />
                                    </div>
                                </motion.div>

                                <motion.h2
                                    variants={itemVariants}
                                    className="text-3xl font-bold text-gray-800 dark:text-white mb-2"
                                >
                                    {t('auth.adminLogin')}
                                </motion.h2>

                                <motion.p
                                    variants={itemVariants}
                                    className="text-gray-600 dark:text-gray-400"
                                >
                                    {t('auth.adminLoginSubtitle')} 🔐
                                </motion.p>
                            </motion.div>

                            {/* Admin Warning Notice */}
                            <motion.div
                                variants={itemVariants}
                                className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl"
                            >
                                <div className="flex items-start gap-3">
                                    <FaLock className="text-red-600 dark:text-red-400 mt-1 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                                            {t('auth.adminSecurityNotice')}
                                        </p>
                                        <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                                            {t('auth.adminSecurityWarning')}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Form */}
                            <Formik
                                initialValues={{
                                    email: 'admin1@hotel.com',
                                    password: 'password123',
                                }}
                                validationSchema={validationSchema}
                                onSubmit={handleSubmit}
                            >
                                {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
                                    <Form layout="vertical" onFinish={handleSubmit}>
                                        <motion.div variants={itemVariants}>
                                            <Form.Item
                                                label={
                                                    <span className="text-gray-700 dark:text-gray-300 font-semibold">
                                                        {t('auth.adminEmail')}
                                                    </span>
                                                }
                                                validateStatus={errors.email && touched.email ? 'error' : ''}
                                                help={errors.email && touched.email ? errors.email : ''}
                                            >
                                                <Input
                                                    name="email"
                                                    type="email"
                                                    prefix={
                                                        <MailOutlined className="text-red-500 dark:text-red-400" />
                                                    }
                                                    placeholder="admin@hotel.com"
                                                    value={values.email}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    size="large"
                                                    className="rounded-xl"
                                                />
                                            </Form.Item>
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <Form.Item
                                                label={
                                                    <span className="text-gray-700 dark:text-gray-300 font-semibold">
                                                        {t('auth.password')}
                                                    </span>
                                                }
                                                validateStatus={errors.password && touched.password ? 'error' : ''}
                                                help={errors.password && touched.password ? errors.password : ''}
                                            >
                                                <Input.Password
                                                    name="password"
                                                    prefix={
                                                        <LockOutlined className="text-red-500 dark:text-red-400" />
                                                    }
                                                    placeholder="••••••••"
                                                    value={values.password}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    size="large"
                                                    className="rounded-xl"
                                                />
                                            </Form.Item>
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <Form.Item>
                                                <div className="flex float-end justify-between">
                                                    {/* <Checkbox
                                                        name="remember"
                                                        checked={values.remember}
                                                        onChange={handleChange}
                                                        className="text-gray-700 dark:text-gray-300"
                                                    >
                                                        {t('auth.rememberMe')}
                                                    </Checkbox> */}
                                                    <Button
                                                        type="link"
                                                        className="p-0 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                                                    >
                                                        {t('auth.forgotPassword')}
                                                    </Button>
                                                </div>
                                            </Form.Item>
                                        </motion.div>

                                        <motion.div
                                            variants={itemVariants}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <Form.Item className="mb-0">
                                                <Button
                                                    type="primary"
                                                    htmlType="submit"
                                                    loading={loading}
                                                    size="large"
                                                    className="w-full h-12 rounded-xl font-semibold text-base bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 hover:from-red-700 hover:via-orange-700 hover:to-amber-700 border-0 shadow-lg"
                                                >
                                                    {loading ? t('auth.authenticating') : t('auth.adminLogin')}
                                                </Button>
                                            </Form.Item>
                                        </motion.div>
                                    </Form>
                                )}
                            </Formik>

                            {/* Footer */}
                            <motion.div
                                variants={itemVariants}
                                className="text-center mt-6"
                            >
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t('auth.adminFooter')}
                                </p>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    )
}

export default AdminLogin
