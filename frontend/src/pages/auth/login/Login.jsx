import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Form, Input, Button, Checkbox } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { FaHotel, FaShieldAlt, FaLock } from 'react-icons/fa'
import { MdSecurity } from 'react-icons/md'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { GOOGLE_AUTH_URL, ROUTES } from '@constants'
import { login } from '../hook'
import { toast } from 'react-toastify'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import ThemeToggle from '../../../components/ui/ThemeToggle'
import { useDispatch } from 'react-redux'
import { setCredentials } from '@store/slices/authSlice'
import { SiGmail } from 'react-icons/si'

const Login = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(false)

  const from = location.state?.from?.pathname || ROUTES.HOME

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
      // Dispatch credentials to Redux store
      dispatch(setCredentials({
        user: response.data.user,
        token: response.data.accessToken,
        refreshToken: response.data.refreshToken
      }))
      toast.success(t('auth.loginSuccess'))
      navigate(from, { replace: true })
    } catch {
      toast.error(t('auth.loginError'))
    } finally {
      setLoading(false)
    }
  }

  // Animation variants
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
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  }

  const pulseVariants = {
    initial: { scale: 1, opacity: 0.5 },
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.5, 0.8, 0.5],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900">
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

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          variants={pulseVariants}
          initial="initial"
          animate="animate"
          className="absolute -top-40 -left-40 w-80 h-80 bg-blue-400 dark:bg-blue-600 rounded-full blur-3xl"
        />
        <motion.div
          variants={pulseVariants}
          initial="initial"
          animate="animate"
          style={{ animationDelay: '1s' }}
          className="absolute -bottom-40 -right-40 w-80 h-80 bg-purple-400 dark:bg-purple-600 rounded-full blur-3xl"
        />
        <motion.div
          variants={pulseVariants}
          initial="initial"
          animate="animate"
          style={{ animationDelay: '2s' }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-300 dark:bg-indigo-600 rounded-full blur-3xl opacity-30"
        />
      </div>

      {/* Floating Icons */}
      <motion.div
        variants={floatingVariants}
        initial="initial"
        animate="animate"
        className="absolute top-20 left-20 text-blue-400 dark:text-blue-300 opacity-20"
      >
        <FaHotel size={60} />
      </motion.div>
      <motion.div
        variants={floatingVariants}
        initial="initial"
        animate="animate"
        style={{ animationDelay: '1s' }}
        className="absolute bottom-20 right-20 text-purple-400 dark:text-purple-300 opacity-20"
      >
        <MdSecurity size={60} />
      </motion.div>
      <motion.div
        variants={floatingVariants}
        initial="initial"
        animate="animate"
        style={{ animationDelay: '2s' }}
        className="absolute top-40 right-40 text-indigo-400 dark:text-indigo-300 opacity-20"
      >
        <FaShieldAlt size={50} />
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
                <div className="w-32 h-32 mx-auto bg-linear-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                  <FaHotel className="text-white text-6xl" />
                </div>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-5xl font-bold bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4"
              >
                {t('auth.hotelManagement')}
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-xl text-gray-600 dark:text-gray-300 mb-8"
              >
                {t('auth.hotelManagementSystem')}
              </motion.p>

              {/* Feature List */}
              <motion.div variants={itemVariants} className="space-y-4 text-left max-w-md mx-auto">
                {[
                  { icon: <FaShieldAlt />, text: t('auth.securityFeature1') },
                  { icon: <FaLock />, text: t('auth.securityFeature2') },
                  { icon: <MdSecurity />, text: t('auth.securityFeature3') }
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ x: 10 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm"
                  >
                    <span className="text-blue-600 dark:text-blue-400 text-xl">
                      {feature.icon}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {feature.text}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div variants={itemVariants}>
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20"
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
                  <div className="w-16 h-16 mx-auto bg-linear-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <FaLock className="text-white text-2xl" />
                  </div>
                </motion.div>

                <motion.h2
                  variants={itemVariants}
                  className="text-3xl font-bold text-gray-800 dark:text-white mb-2"
                >
                  {t('auth.login')}
                </motion.h2>

                <motion.p
                  variants={itemVariants}
                  className="text-gray-600 dark:text-gray-400"
                >
                  {t('auth.welcomeBack')} 👋
                </motion.p>
              </motion.div>

              {/* Form */}
              <Formik
                initialValues={{
                  email: 'customer1@gmail.com',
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
                          <span className="text-gray-700 dark:text-gray-300 font-medium">
                            {t('auth.email')}
                          </span>
                        }
                        validateStatus={errors.email && touched.email ? 'error' : ''}
                        help={errors.email && touched.email ? errors.email : ''}
                      >
                        <Input
                          name="email"
                          type="email"
                          prefix={
                            <MailOutlined className="text-gray-400 dark:text-gray-500" />
                          }
                          placeholder="example@hotel.com"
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
                          <span className="text-gray-700 dark:text-gray-300 font-medium">
                            {t('auth.password')}
                          </span>
                        }
                        validateStatus={errors.password && touched.password ? 'error' : ''}
                        help={errors.password && touched.password ? errors.password : ''}
                      >
                        <Input.Password
                          name="password"
                          prefix={
                            <LockOutlined className="text-gray-400 dark:text-gray-500" />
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
                            className="p-0 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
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
                          className="w-full h-12 rounded-xl font-semibold text-base bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 shadow-lg"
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
                className="text-center mt-6"
              >
                <p className="text-gray-600 dark:text-gray-400">
                  {t('auth.noAccount')}{' '}
                  <Link
                    to={ROUTES.REGISTER}
                    className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                  >
                    {t('auth.register.title')}
                  </Link>
                </p>
              </motion.div>

              {/* Divider */}
              <motion.div variants={itemVariants} className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400">
                      {t('auth.continueWith')}
                    </span>
                  </div>
                </div>

                <div className="mt-6 w-full flex justify-center items-center">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Button
                      type='primary'
                      className='bg-red-400 text-white'
                      icon={<SiGmail size={15} />}
                      danger
                      onClick={() => {
                        window.location.href = GOOGLE_AUTH_URL;
                      }}
                    >
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('auth.google')}
                      </span>
                    </Button>
                  </motion.button>

                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login

