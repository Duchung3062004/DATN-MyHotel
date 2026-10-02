import { Link } from 'react-router-dom'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { Avatar, Button } from 'antd'
import { BiArrowToLeft } from 'react-icons/bi'
import { GiSparkles } from 'react-icons/gi'
import { useTranslation } from 'react-i18next'
import { APP_NAME, URL_AVATAR, ROUTES } from '@constants'
import ThemeToggle from '../../../../components/ui/ThemeToggle'
import LanguageToggle from '../../../../components/ui/LanguageToggle'

export default function ForgotPasswordHeader() {
    const { t } = useTranslation()

    return (
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute top-0 left-0 right-0 z-50 p-6"
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <Link to="/" className="flex items-center space-x-3 group">
                    <motion.div
                        whileHover={{ scale: 1.05, rotate: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative"
                    >
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-600 via-red-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                            <Avatar src={URL_AVATAR} />
                        </div>
                        <motion.div
                            className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <GiSparkles className="w-2 h-2 text-white" />
                        </motion.div>
                    </motion.div>
                    <div className="flex flex-col">
                        <span className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">
                            {APP_NAME}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            Professional Platform
                        </span>
                    </div>
                </Link>

                <div className="flex items-center space-x-4">
                    <LanguageToggle />
                    <ThemeToggle />
                    <Link to={ROUTES.LOGIN}>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                                variant="ghost"
                                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                            >
                                <BiArrowToLeft className="h-4 w-4 mr-2" />
                                {t('auth.login')}
                            </Button>
                        </motion.div>
                    </Link>
                </div>
            </div>
        </motion.header>
    )
}
