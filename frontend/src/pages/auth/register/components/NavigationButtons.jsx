import { AnimatePresence, motion as Motion } from 'framer-motion'
import { Button } from 'antd'
import { BiArrowToLeft } from 'react-icons/bi'
import { BsArrowRight } from 'react-icons/bs'
import { useTranslation } from 'react-i18next'

export default function NavigationButtons({
    currentStep,
    prevStep,
    nextStep,
    isPending
}) {
    const { t } = useTranslation()

    return (
        <div className="flex items-center justify-between pt-4">
            {currentStep > 1 ? (
                <Motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        htmlType="button"
                        variant="outline"
                        onClick={prevStep}
                        className="h-12 px-6 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                        <BiArrowToLeft className="h-4 w-4 mr-2" />
                        {t('auth.register.back')}
                    </Button>
                </Motion.div>
            ) : (
                <div />
            )}

            {currentStep < 3 ? (
                <Motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        htmlType="button"
                        onClick={nextStep}
                        className="h-12 px-6 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                        {t('auth.register.next')}
                        <BsArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                </Motion.div>
            ) : (
                <Motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        htmlType="submit"
                        className="h-12 px-6 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                        disabled={isPending}
                    >
                        <AnimatePresence mode="wait">
                            {isPending ? (
                                <Motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center space-x-2"
                                >
                                    <Motion.div
                                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{
                                            duration: 1,
                                            repeat: Infinity,
                                            ease: 'linear'
                                        }}
                                    />
                                    <span>{t('auth.register.submitting')}</span>
                                </Motion.div>
                            ) : (
                                <Motion.div
                                    key="register"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center space-x-2"
                                >
                                    <span>{t('auth.register.submit')}</span>
                                    <BsArrowRight className="h-4 w-4" />
                                </Motion.div>
                            )}
                        </AnimatePresence>
                    </Button>
                </Motion.div>
            )}
        </div>
    )
}
