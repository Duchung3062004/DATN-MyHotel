import { Card, Rate } from 'antd'
import { motion } from 'framer-motion'

const ReviewCard = ({ review }) => {
  return (
    <motion.div whileHover={{ y: -2 }}>
      <Card className="rounded-xl! border border-gray-200! dark:border-gray-700! bg-white! dark:bg-gray-800!">
        <div className="flex items-center gap-3 mb-2">
          <Rate disabled value={review?.rating ?? 0} className="text-sm!" />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {review?.userName ?? '—'} • {review?.createdAt ?? '—'}
          </span>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-sm">{review?.comment ?? '—'}</p>
      </Card>
    </motion.div>
  )
}

export default ReviewCard
