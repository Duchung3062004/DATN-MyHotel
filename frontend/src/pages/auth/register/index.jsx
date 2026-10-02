import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion'
import { Card } from 'antd'
import { BiUser } from 'react-icons/bi'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Typography } from 'antd'
import { ROUTES } from '@constants'
import { useRegister } from '../hook'
import { BackgroundElements, RegisterHeader, RegisterBranding, ProgressSteps, Step1BasicInfo, Step2Security, Step3Terms, NavigationButtons, SocialLoginButtons } from './components'

const { Title } = Typography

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

export default function RegisterPage() {
    const { t } = useTranslation()
    const { register, isPending } = useRegister()
    const navigate = useNavigate()

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [currentStep, setCurrentStep] = useState(1)
    const [formData, setFormData] = useState({
        fullName: '',
        userName: '',
        email: '',
        password: '',
        confirmPassword: '',
        terms: false,
        newsletter: false
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        register(
            {
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                userName: formData.userName
            },
            {
                onSuccess: () => {
                    toast.success(t('auth.register.success'))
                    navigate(ROUTES.LOGIN)
                },
                onError: () => {
                    toast.error(t('auth.register.error'))
                }
            }
        )
    }

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const nextStep = () => {
        if (currentStep < 3) {
            setCurrentStep(currentStep + 1)
        }
    }

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1)
        }
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
            <BackgroundElements />
            <RegisterHeader />

            {/* Main Content */}
            <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
                <motion.div
                    className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <RegisterBranding />

                    {/* Right Side - Registration Form */}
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
                                        <div className="w-16 h-16 mx-auto bg-linear-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 rounded-2xl flex items-center justify-center">
                                            <BiUser className="h-8 w-8 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                            <Title className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {t('auth.register.title')}
                                            </Title>
                                            <p className="text-gray-600 dark:text-gray-300 mt-2">
                                                {t('auth.register.subtitle').replace(
                                                    '{step}',
                                                    currentStep.toString()
                                                )}
                                            </p>
                                        </div>
                                    </motion.div>

                                    <ProgressSteps currentStep={currentStep} />
                                </div>

                                <div className="space-y-6">
                                    <motion.form
                                        onSubmit={handleSubmit}
                                        className="space-y-6"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.6, delay: 0.8 }}
                                    >
                                        <AnimatePresence mode="wait">
                                            {currentStep === 1 && (
                                                <Step1BasicInfo
                                                    formData={formData}
                                                    handleInputChange={handleInputChange}
                                                />
                                            )}

                                            {currentStep === 2 && (
                                                <Step2Security
                                                    formData={formData}
                                                    handleInputChange={handleInputChange}
                                                    showPassword={showPassword}
                                                    setShowPassword={setShowPassword}
                                                    showConfirmPassword={showConfirmPassword}
                                                    setShowConfirmPassword={setShowConfirmPassword}
                                                />
                                            )}

                                            {currentStep === 3 && (
                                                <Step3Terms
                                                    formData={formData}
                                                    handleInputChange={handleInputChange}
                                                />
                                            )}
                                        </AnimatePresence>

                                        <NavigationButtons
                                            currentStep={currentStep}
                                            prevStep={prevStep}
                                            nextStep={nextStep}
                                            isPending={isPending}
                                        />
                                    </motion.form>

                                    <SocialLoginButtons />

                                    <div className="text-center">
                                        <p className="text-sm text-gray-600 dark:text-gray-300">
                                            {t('auth.register.have_account')}{' '}
                                            <Link
                                                to={ROUTES.LOGIN}
                                                className="font-medium text-green-600 dark:text-green-400 hover:text-green-500 dark:hover:text-green-300 transition-colors duration-200"
                                            >
                                                {t('auth.register.login_link')}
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