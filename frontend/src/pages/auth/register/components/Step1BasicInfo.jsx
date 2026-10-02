// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { Input } from 'antd'
import { BiUser } from 'react-icons/bi'
import { BsMailbox } from 'react-icons/bs'
import { useTranslation } from 'react-i18next'

export default function Step1BasicInfo({ formData, handleInputChange }) {
    const { t } = useTranslation()

    return (
        <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
        >
            <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('auth.register.first_name')}
                </p>
                <div className="relative group">
                    <BiUser className="absolute left-3 top-3 h-4 w-4 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200" />
                    <Input
                        id="fullName"
                        placeholder={t('auth.register.first_name_placeholder')}
                        className="pl-10 h-12 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 transition-colors duration-200"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        required
                    />
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('auth.register.email')}
                </p>
                <div className="relative group">
                    <BsMailbox className="absolute left-3 top-3 h-4 w-4 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200" />
                    <Input
                        id="email"
                        type="email"
                        placeholder={t('auth.register.email_placeholder')}
                        className="pl-10 h-12 border-gray-200 dark:border-gray-600 focus:border-green-500 dark:focus:border-green-400 transition-colors duration-200"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                    />
                </div>
            </div>
        </motion.div>
    )
}
