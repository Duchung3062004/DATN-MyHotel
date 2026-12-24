import { Card, Rate, Tag } from 'antd'
import { FiMapPin } from 'react-icons/fi'
import { motion as Motion } from 'framer-motion'

const HotelCard = ({ hotel, onClick }) => {
  return (
    <Motion.div whileHover={{ y: -4 }}>
      <Card
        hoverable
        className="rounded-xl! overflow-hidden!"
        cover={
          <img
            alt={hotel.name}
            src={hotel.bannerURL}
            className="h-48 object-cover w-full"
          />
        }
        onClick={onClick}
      >
        <Card.Meta
          title={<span className="text-lg font-semibold text-gray-900 dark:text-white">{hotel.name}</span>}
          description={
            <div className="space-y-2">
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <FiMapPin className="mr-2 shrink-0" />
                <span className="text-sm line-clamp-2">{hotel.address}</span>
              </div>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <Rate disabled defaultValue={hotel.avgRating ?? 0} className="text-sm [&_.ant-rate-star]:mr-0.5!" />
                <span className="text-xl font-bold text-primary">
                  {hotel.startingPrice != null ? `${Number(hotel.startingPrice).toLocaleString()} VND` : '—'}
                </span>
              </div>
              {hotel.hasParking && (
                <Tag color="green" className="mt-2">Free Parking</Tag>
              )}
            </div>
          }
        />
      </Card>
    </Motion.div>
  )
}

export default HotelCard
