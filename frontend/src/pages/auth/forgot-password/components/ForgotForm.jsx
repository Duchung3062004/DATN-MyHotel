import { motion as Motion, AnimatePresence } from 'framer-motion'
import { Input, Button } from 'antd'
import { MailOutlined } from '@ant-design/icons'
import { FaPaperPlane, FaExclamationCircle } from 'react-icons/fa'
import { useTranslation } from 'react-i18next'

export default function ForgotForm({ email, setEmail, error, isLoading, onSubmit }) {
  const { t } = useTranslation()

  return (
    <Motion.form
      key="forgot-form"
      onSubmit={onSubmit}
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('auth.email')}
        </p>
        <div className="relative group">
          <MailOutlined className="absolute left-3 top-3 h-4 w-4 text-gray-400 group-focus-within:text-orange-500 transition-colors duration-200 z-10" />
          <Input
            id="email"
            type="email"
            placeholder="example@hotel.com"
            className="pl-10 h-12 border-gray-200 dark:border-gray-600 focus:border-orange-500 dark:focus:border-orange-400 transition-colors duration-200"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        {error && (
          <Motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500 flex items-center"
          >
            <FaExclamationCircle className="h-4 w-4 mr-1" />
            {error}
          </Motion.p>
        )}
      </div>

      <Motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Button
          type="primary"
          htmlType="submit"
          className="w-full h-12 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-0"
          loading={isLoading}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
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
                <span>Đang gửi...</span>
              </Motion.div>
            ) : (
              <Motion.div
                key="send"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center space-x-2"
              >
                <FaPaperPlane className="h-4 w-4" />
                <span>Gửi link khôi phục</span>
              </Motion.div>
            )}
          </AnimatePresence>
        </Button>
      </Motion.div>
    </Motion.form>
  )
}
