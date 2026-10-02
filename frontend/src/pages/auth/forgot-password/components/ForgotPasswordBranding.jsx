import { motion } from 'framer-motion'
import { FaShieldAlt, FaClock, FaCheckCircle, FaKey, FaExclamationCircle } from 'react-icons/fa'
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

export default function ForgotPasswordBranding() {
  const { t } = useTranslation()

  const features = [
    {
      icon: <FaShieldAlt className="h-5 w-5" />,
      text: 'Bảo mật tuyệt đối'
    },
    {
      icon: <FaClock className="h-5 w-5" />,
      text: 'Xử lý nhanh chóng'
    },
    {
      icon: <FaCheckCircle className="h-5 w-5" />,
      text: 'Đáng tin cậy'
    }
  ]

  return (
    <motion.div className="hidden lg:block space-y-8" variants={itemVariants}>
      <div className="space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="inline-flex items-center px-4 py-2 bg-white/20 dark:bg-white/10 backdrop-blur-sm rounded-full border border-white/30 dark:border-white/20"
        >
          <FaKey className="h-4 w-4 mr-2 text-orange-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Khôi phục an toàn
          </span>
        </motion.div>

        <motion.h1
          className="text-5xl font-bold text-gray-900 dark:text-white leading-tight"
          variants={itemVariants}
        >
          Quên mật khẩu?{' '}
          <span className="bg-gradient-to-r from-orange-600 to-red-600 dark:from-orange-400 dark:to-red-400 bg-clip-text text-transparent">
            Đừng lo lắng
          </span>
        </motion.h1>

        <motion.p
          className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed"
          variants={itemVariants}
        >
          Chúng tôi sẽ gửi hướng dẫn khôi phục mật khẩu đến email của bạn. Quá
          trình này đơn giản và an toàn.
        </motion.p>
      </div>

      <motion.div className="grid grid-cols-1 gap-4" variants={itemVariants}>
        {features.map((feature, index) => (
          <motion.div
            key={index}
            className="flex items-center space-x-3 p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/50"
            whileHover={{ scale: 1.02, x: 10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900 dark:to-red-900 rounded-lg flex items-center justify-center text-orange-600 dark:text-orange-400">
              {feature.icon}
            </div>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              {feature.text}
            </span>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-2xl border border-orange-200 dark:border-orange-800"
        variants={itemVariants}
      >
        <div className="flex items-start space-x-3">
          <FaExclamationCircle className="h-5 w-5 text-orange-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Lưu ý quan trọng
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Link khôi phục mật khẩu chỉ có hiệu lực trong 24 giờ. Vui lòng kiểm
              tra cả hộp thư spam nếu không thấy email.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
