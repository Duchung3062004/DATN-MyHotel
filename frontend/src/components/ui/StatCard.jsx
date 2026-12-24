import { Card } from 'antd'
import { motion as Motion } from 'framer-motion'

const StatCard = ({ icon, title, value, trend, color = 'blue' }) => {
  const colorMap = {
    blue: 'text-blue-600 dark:text-blue-400',
    green: 'text-green-600 dark:text-green-400',
    orange: 'text-orange-600 dark:text-orange-400',
    purple: 'text-purple-600 dark:text-purple-400',
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <Motion.div whileHover={{ y: -2 }}>
      <Card className="rounded-xl! shadow-sm! border border-gray-200! dark:border-gray-700! bg-white! dark:bg-gray-800!">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            {trend != null && (
              <span className={`text-sm font-medium ${c}`}>{trend}</span>
            )}
          </div>
          {icon && <div className={`text-2xl ${c}`}>{icon}</div>}
        </div>
      </Card>
    </Motion.div>
  )
}

export default StatCard
