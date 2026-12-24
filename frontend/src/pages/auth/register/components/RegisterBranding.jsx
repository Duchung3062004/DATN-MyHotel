import { motion as Motion } from 'framer-motion'
import { BiStar, BiUser, BiGlobe, BiAward, BiCheckCircle } from 'react-icons/bi'
import { useTranslation } from 'react-i18next'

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

export default function RegisterBranding() {
    const { t } = useTranslation()

    const benefits = [
        {
            icon: <BiUser className="h-5 w-5" />,
            text: t('auth.features.trusted_users')
        },
        {
            icon: <BiGlobe className="h-5 w-5" />,
            text: t('auth.features.access_anywhere')
        },
        {
            icon: <BiAward className="h-5 w-5" />,
            text: t('auth.features.top_quality')
        }
    ]

    return (
        <Motion.div
            className="hidden lg:block space-y-8"
            variants={itemVariants}
        >
            <div className="space-y-6">
                <Motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="inline-flex items-center px-4 py-2 bg-white/20 dark:bg-white/10 backdrop-blur-sm rounded-full border border-white/30 dark:border-white/20"
                >
                    <BiStar className="h-4 w-4 mr-2 text-green-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('auth.branding.join_community')}
                    </span>
                </Motion.div>

                <Motion.h1
                    className="text-5xl font-bold text-gray-900 dark:text-white leading-tight"
                    variants={itemVariants}
                >
                    {t('auth.branding.create_account')}{' '}
                    <p className="uppercase bg-gradient-to-r from-green-600 to-blue-600 dark:from-green-400 dark:to-blue-400 bg-clip-text text-transparent">
                        {t('auth.branding.free')}{' '}
                    </p>
                </Motion.h1>

                <Motion.p
                    className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed"
                    variants={itemVariants}
                >
                    {t('auth.branding.register_description')}
                </Motion.p>
            </div>

            <Motion.div className="grid grid-cols-1 gap-4" variants={itemVariants}>
                {benefits.map((benefit, index) => (
                    <Motion.div
                        key={index}
                        className="flex items-center space-x-3 p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/50"
                        whileHover={{ scale: 1.02, x: 10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 rounded-lg flex items-center justify-center text-green-600 dark:text-green-400">
                            {benefit.icon}
                        </div>
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                            {benefit.text}
                        </span>
                    </Motion.div>
                ))}
            </Motion.div>

            <Motion.div
                className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400"
                variants={itemVariants}
            >
                <div className="flex items-center">
                    <BiCheckCircle className="h-4 w-4 mr-2 text-green-500" />
                    <span>{t('auth.benefits.free_forever')}</span>
                </div>
                <div className="flex items-center">
                    <BiCheckCircle className="h-4 w-4 mr-2 text-green-500" />
                    <span>{t('auth.benefits.no_credit_card')}</span>
                </div>
                <div className="flex items-center">
                    <BiCheckCircle className="h-4 w-4 mr-2 text-green-500" />
                    <span>{t('auth.benefits.support_24_7')}</span>
                </div>
            </Motion.div>
        </Motion.div>
    )
}
