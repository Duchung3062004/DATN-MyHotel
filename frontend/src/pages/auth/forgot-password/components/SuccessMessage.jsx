import { motion, AnimatePresence } from 'framer-motion'
import { Button } from 'antd'
import { FaCheckCircle, FaPaperPlane } from 'react-icons/fa'
import { BiArrowToLeft } from 'react-icons/bi'
import { useTranslation } from 'react-i18next'

export default function SuccessMessage({
  email,
  isLoading,
  onResend,
  onTryOtherEmail
}) {
  const { t } = useTranslation()

  return (
    <motion.div
      key="success-message"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
      className="text-center space-y-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-20 h-20 mx-auto bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 rounded-full flex items-center justify-center"
      >
        <FaCheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
      </motion.div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Email đã được gửi thành công!
        </h3>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          Chúng tôi đã gửi link khôi phục mật khẩu đến{' '}
          <span className="font-medium text-orange-600 dark:text-orange-400">
            {email}
          </span>
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Vui lòng kiểm tra email và làm theo hướng dẫn. Nếu không thấy email,
          hãy kiểm tra hộp thư spam.
        </p>
      </div>

      <div className="space-y-3">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={onResend}
            className="w-full h-12 border-orange-200 dark:border-orange-600 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors duration-200"
            loading={isLoading}
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center space-x-2"
                >
                  <motion.div
                    className="w-4 h-4 border-2 border-orange-300 border-t-orange-600 rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: 'linear'
                    }}
                  />
                  <span>Đang gửi lại...</span>
                </motion.div>
              ) : (
                <motion.div
                  key="resend"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center space-x-2"
                >
                  <FaPaperPlane className="h-4 w-4" />
                  <span>Gửi lại email</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={onTryOtherEmail}
            variant="ghost"
            className="w-full h-12 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
          >
            <BiArrowToLeft className="h-4 w-4 mr-2" />
            Thử email khác
          </Button>
        </motion.div>
      </div>
    </motion.div>
  )
}
