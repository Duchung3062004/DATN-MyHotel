import { Card, Rate, Tag } from 'antd'
import { motion as Motion } from 'framer-motion'
import { UserOutlined } from '@ant-design/icons'

const RoomCard = ({ room, onClick }) => {
  return (
    <Motion.div whileHover={{ y: -4 }}>
      <Card
        hoverable
        className="rounded-xl! overflow-hidden!"
        cover={
          <img
            alt={room?.name}
            src={room?.imageURL || room?.bannerURL}
            className="h-48 object-cover w-full"
          />
        }
        onClick={onClick}
      >
        <Card.Meta
          title={<span className="text-lg font-semibold text-gray-900 dark:text-white">{room?.name}</span>}
          description={
            <div className="space-y-2">
              <div className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
                <UserOutlined className="mr-2" />
                <span>{room?.capacity ?? '—'} guests</span>
              </div>
              <div className="flex items-center justify-between flex-wrap gap-2">
                {room?.pricePerNight != null && (
                  <span className="text-xl font-bold text-primary">
                    {Number(room.pricePerNight).toLocaleString()} VND / night
                  </span>
                )}
                {room?.bedSingle > 0 && <Tag>Single: {room.bedSingle}</Tag>}
                {room?.bedDouble > 0 && <Tag>Double: {room.bedDouble}</Tag>}
              </div>
            </div>
          }
        />
      </Card>
    </Motion.div>
  )
}

export default RoomCard
