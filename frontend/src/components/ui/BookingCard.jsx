import { Card, Tag } from 'antd'
import { motion } from 'framer-motion'
import { CalendarOutlined } from '@ant-design/icons'

const statusColors = {
  PENDING: 'orange',
  CONFIRMED: 'green',
  CANCELLED: 'red',
}

const BookingCard = ({ booking, onClick }) => {
  const status = booking?.status ?? 'PENDING'
  const color = statusColors[status] || 'default'

  return (
    <motion.div whileHover={{ y: -2 }}>
      <Card
        hoverable
        className="rounded-xl! border border-gray-200! dark:border-gray-700! bg-white! dark:bg-gray-800!"
        onClick={onClick}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{booking?.hotelName ?? '—'}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              <CalendarOutlined className="mr-1" />
              {booking?.checkinDate} → {booking?.checkoutDate}
            </p>
            {booking?.totalPrice != null && (
              <p className="text-primary font-semibold mt-2">
                {Number(booking.totalPrice).toLocaleString()} VND
              </p>
            )}
          </div>
          <Tag color={color}>{status}</Tag>
        </div>
      </Card>
    </motion.div>
  )
}

export default BookingCard
