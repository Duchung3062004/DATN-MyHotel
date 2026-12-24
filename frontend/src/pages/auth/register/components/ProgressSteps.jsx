import { motion as Motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

export default function ProgressSteps({ currentStep }) {
    const { t } = useTranslation()

    const steps = [
        {
            number: 1,
            title: t('auth.steps.basic_info'),
            description: t('auth.steps.basic_info_desc')
        },
        {
            number: 2,
            title: t('auth.steps.security'),
            description: t('auth.steps.security_desc')
        },
        {
            number: 3,
            title: t('auth.steps.complete'),
            description: t('auth.steps.complete_desc')
        }
    ]

    return (
        <Motion.div
            className="flex items-center justify-center space-x-4 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
        >
            {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                    <Motion.div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= step.number
                            ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
                            }`}
                        animate={{
                            scale: currentStep === step.number ? 1.1 : 1
                        }}
                        transition={{ duration: 0.2 }}
                    >
                        {step.number}
                    </Motion.div>
                    {index < steps.length - 1 && (
                        <div
                            className={`w-8 h-0.5 mx-2 ${currentStep > step.number
                                ? 'bg-gradient-to-r from-green-500 to-blue-500'
                                : 'bg-gray-200 dark:bg-gray-600'
                                }`}
                        />
                    )}
                </div>
            ))}
        </Motion.div>
    )
}
