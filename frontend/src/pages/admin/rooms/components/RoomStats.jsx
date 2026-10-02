import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { useGetRoomStats } from '../hooks'

const RoomStats = () => {
    const { t } = useTranslation()
    const { data: stats, isLoading, isFetching } = useGetRoomStats()

    console.log('stats', stats);

    const statsData = [
        {
            title: t('admin.rooms.stats.total'),
            value: stats?.totalRooms ?? 0,
            prefix: <HomeOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!'
        },
        {
            title: t('admin.rooms.stats.available'),
            value: stats?.roomsByStatus?.AVAILABLE ?? 0,
            prefix: <CheckCircleOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!'
        },
        {
            title: t('admin.rooms.status.lock'),
            value: stats?.roomsByStatus?.LOCK ?? 0,
            prefix: <ClockCircleOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50! dark:bg-amber-900/20!',
            border: 'border-amber-200! dark:border-amber-800!'
        },
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {statsData.map((stat, index) => (
                <Col xs={12} sm={8} lg={4} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        <Statistic
                            loading={isLoading || isFetching}
                            title={<span className="text-gray-600 dark:text-gray-400">{stat.title}</span>}
                            value={stat.value}
                            prefix={stat.prefix}
                            valueStyle={{ color: stat.color, fontWeight: 700 }}
                        />
                    </Card>
                </Col>
            ))}
        </Row>
    )
}

export default RoomStats
