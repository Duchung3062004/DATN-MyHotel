// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Checkbox } from 'antd'
import { useTranslation } from 'react-i18next'
import { APP_NAME } from '@constants'

export default function Step3Terms({ formData, handleInputChange }) {
    const { t } = useTranslation()

    return (
        <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
        >
            <div className="space-y-4">
                <div className="flex items-start space-x-3">
                    <Checkbox
                        id="terms"
                        checked={formData.terms}
                        onChange={(e) => handleInputChange('terms', e.target.checked)}
                        required
                    />
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                        {t('auth.register.terms')}{' '}
                        <Link
                            to="/terms"
                            className="text-green-600 dark:text-green-400 hover:text-green-500 dark:hover:text-green-300 transition-colors duration-200"
                        >
                            {t('auth.register.terms_link')}
                        </Link>{' '}
                        {t('auth.register.and')}{' '}
                        <Link
                            to="/privacy"
                            className="text-green-600 dark:text-green-400 hover:text-green-500 dark:hover:text-green-300 transition-colors duration-200"
                        >
                            {t('auth.register.privacy_link')}
                        </Link>
                    </p>
                </div>

                <div className="flex items-start space-x-3">
                    <Checkbox
                        id="newsletter"
                        checked={formData.newsletter}
                        onChange={(e) => handleInputChange('newsletter', e.target.checked)}
                    />
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                        {t('auth.register.newsletter').replace('{app_name}', APP_NAME)}
                    </p>
                </div>
            </div>
        </motion.div>
    )
}
