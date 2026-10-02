import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, Input, Button, Checkbox, Select } from 'antd'
import { LockOutlined, MailOutlined, IdcardOutlined } from '@ant-design/icons'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { FaUserTie, FaBriefcase, FaTasks, FaClock, FaClipboardCheck } from 'react-icons/fa'
import { MdWork, MdBadge, MdWorkspaces } from 'react-icons/md'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { login } from '../hook'
import { toast } from 'react-toastify'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import ThemeToggle from '../../../components/ui/ThemeToggle'
import { useDispatch } from 'react-redux'
import { setCredentials } from '@store/slices/authSlice'

const { Option } = Select

const EmployeeLogin = () => {
    const { t } = useTranslation()
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(false)


    const validationSchema = Yup.object({
        email: Yup.string()
            .email(t('forms.invalidEmail'))
            .required(t('forms.required')),
        password: Yup.string()
            .min(6, t('forms.passwordTooShort'))
            .required(t('forms.required')),
    })

    const handleSubmit = async (values) => {
        setLoading(true)
        try {
            const response = await login(values.email, values.password)
            if (response.data.user.role.name.toLowerCase() === 'staff') {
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
            // Dispatch credentials to Redux store
            // dispatch(setCredentials({
            //     user: response.user,
            //     token: response.token,
            //     refreshToken: response.refreshToken
            // }))
            // toast.success(t('auth.loginSuccess'))
            // navigate(from, { replace: true })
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
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-linear-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-green-900 dark:to-teal-900">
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
                    className="absolute -top-40 -left-40 w-80 h-80 bg-green-400 dark:bg-green-600 rounded-full blur-3xl"
                />
                <motion.div
                    variants={pulseVariants}
                    animate="animate"
                    style={{ animationDelay: '1s' }}
                    className="absolute -bottom-40 -right-40 w-80 h-80 bg-emerald-400 dark:bg-emerald-600 rounded-full blur-3xl"
                />
                <motion.div
                    variants={pulseVariants}
                    animate="animate"
                    style={{ animationDelay: '2s' }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-300 dark:bg-teal-600 rounded-full blur-3xl opacity-30"
                />
            </div>

            {/* Floating Icons */}
            <motion.div
                variants={floatingVariants}
                animate="animate"
                className="absolute top-20 left-20 text-green-400 dark:text-green-300 opacity-20"
            >
                <FaUserTie size={70} />
            </motion.div>
            <motion.div
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '1s' }}
                className="absolute bottom-20 right-20 text-emerald-400 dark:text-emerald-300 opacity-20"
            >
                <MdWork size={70} />
            </motion.div>
            <motion.div
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '2s' }}
                className="absolute top-40 right-40 text-teal-400 dark:text-teal-300 opacity-20"
            >
                <FaBriefcase size={60} />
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
                                <div className="w-32 h-32 mx-auto bg-linear-to-br from-green-500 via-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center shadow-2xl">
                                    <FaUserTie className="text-white text-6xl" />
                                </div>
                            </motion.div>

                            <motion.h1
                                variants={itemVariants}
                                className="text-5xl font-bold bg-linear-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-4"
                            >
                                {t('auth.employeePortal')}
                            </motion.h1>

                            <motion.p
                                variants={itemVariants}
                                className="text-xl text-gray-600 dark:text-gray-300 mb-8"
                            >
                                {t('auth.employeeLoginSubtitle')}
                            </motion.p>

                            {/* Employee Features */}
                            <motion.div variants={itemVariants} className="space-y-4 text-left max-w-md mx-auto">
                                {[
                                    { icon: <FaTasks />, text: t('auth.employeeFeature1'), desc: t('auth.employeeFeature1Desc') },
                                    { icon: <FaClock />, text: t('auth.employeeFeature2'), desc: t('auth.employeeFeature2Desc') },
                                    { icon: <FaClipboardCheck />, text: t('auth.employeeFeature3'), desc: t('auth.employeeFeature3Desc') }
                                ].map((feature, index) => (
                                    <motion.div
                                        key={index}
                                        whileHover={{ x: 10, scale: 1.02 }}
                                        className="flex items-start gap-4 p-4 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-lg"
                                    >
                                        <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl bg-linear-to-br from-green-500 to-emerald-500 text-white shadow-lg">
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

                            {/* Employee Badge */}
                            <motion.div
                                variants={itemVariants}
                                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-full font-semibold shadow-lg"
                            >
                                <MdBadge className="text-2xl" />
                                <span>Staff Member</span>
                            </motion.div>
                        </motion.div>
                    </motion.div>

                    {/* Right Side - Login Form */}
                    <motion.div variants={itemVariants}>
                        <motion.div
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.6 }}
                            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-green-200/50 dark:border-green-700/50"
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
                                    <div className="w-20 h-20 mx-auto bg-linear-to-br from-green-500 via-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                                        <MdWorkspaces className="text-white text-3xl" />
                                    </div>
                                </motion.div>

                                <motion.h2
                                    variants={itemVariants}
                                    className="text-3xl font-bold text-gray-800 dark:text-white mb-2"
                                >
                                    {t('auth.employeeLogin')}
                                </motion.h2>

                                <motion.p
                                    variants={itemVariants}
                                    className="text-gray-600 dark:text-gray-400"
                                >
                                    {t('auth.employeeLoginSubtitle')} 💼
                                </motion.p>
                            </motion.div>

                            {/* Welcome Message */}
                            <motion.div
                                variants={itemVariants}
                                className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-xl"
                            >
                                <div className="flex items-start gap-3">
                                    <FaBriefcase className="text-green-600 dark:text-green-400 mt-1 shrink-0" />
                                    <div>
                                        <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                                            {t('auth.goodMorning')} ☀️
                                        </p>
                                        <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                                            {t('auth.startShift')}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Form */}
                            <Formik
                                initialValues={{
                                    email: 'staff1@hotel.com',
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
                                                        {t('auth.employeeEmail')}
                                                    </span>
                                                }
                                                validateStatus={errors.email && touched.email ? 'error' : ''}
                                                help={errors.email && touched.email ? errors.email : ''}
                                            >
                                                <Input
                                                    name="email"
                                                    type="email"
                                                    prefix={
                                                        <MailOutlined className="text-green-500 dark:text-green-400" />
                                                    }
                                                    placeholder="employee@hotel.com"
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
                                                        <LockOutlined className="text-green-500 dark:text-green-400" />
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
                                                        className="p-0 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300"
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
                                                    className="w-full h-12 rounded-xl font-semibold text-base bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 border-0 shadow-lg"
                                                >
                                                    {loading ? t('auth.loggingIn') : t('auth.login')}
                                                </Button>
                                            </Form.Item>
                                        </motion.div>
                                    </Form>
                                )}
                            </Formik>

                            {/* Footer */}
                            <motion.div
                                variants={itemVariants}
                                className="text-center mt-6 space-y-2"
                            >
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t('auth.employeeSupport')}
                                </p>
                                <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                    <FaClock />
                                    <span>{t('auth.workingHours')}</span>
                                </div>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    )
}

export default EmployeeLogin
