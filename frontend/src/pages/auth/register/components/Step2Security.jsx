import { motion as Motion } from 'framer-motion'
import { Input } from 'antd'
import { BiLock } from 'react-icons/bi'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

export default function Step2Security({
    formData,
    handleInputChange,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword
}) {
    const { t } = useTranslation()

    return (
        <Motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
        >
            <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('auth.register.password')}
                </p>
                <div className="relative group">
                    <BiLock className="absolute left-3 top-3 h-4 w-4 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200" />
                    <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder={t('auth.register.password_placeholder')}
                        className="pl-10 pr-10 h-12 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 transition-colors duration-200"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        required
                    />
                    <Motion.button
                        type="button"
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        onClick={() => setShowPassword(!showPassword)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {showPassword ? (
                            <FiEyeOff className="h-4 w-4" />
                        ) : (
                            <FiEye className="h-4 w-4" />
                        )}
                    </Motion.button>
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('auth.register.confirm_password')}
                </p>
                <div className="relative group">
                    <BiLock className="absolute left-3 top-3 h-4 w-4 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200" />
                    <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder={t('auth.register.confirm_password_placeholder')}
                        className="pl-10 pr-10 h-12 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 transition-colors duration-200"
                        value={formData.confirmPassword}
                        onChange={(e) =>
                            handleInputChange('confirmPassword', e.target.value)
                        }
                        required
                    />
                    <Motion.button
                        type="button"
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {showConfirmPassword ? (
                            <FiEyeOff className="h-4 w-4" />
                        ) : (
                            <FiEye className="h-4 w-4" />
                        )}
                    </Motion.button>
                </div>
            </div>
        </Motion.div>
    )
}
