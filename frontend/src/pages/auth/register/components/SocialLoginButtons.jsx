// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { GOOGLE_AUTH_URL } from '@/constants'
import { SiGmail } from 'react-icons/si'

export default function SocialLoginButtons() {
    const { t } = useTranslation()

    return (
        <>
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                        {t('auth.register.or_register_with')}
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
        </>
    )
}
