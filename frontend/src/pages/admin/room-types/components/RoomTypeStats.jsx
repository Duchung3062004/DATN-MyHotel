import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { AppstoreOutlined, DollarOutlined, ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons'
import { useGetRoomTypeStats } from '../hooks'

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const RoomTypeStats = () => {
    const { t } = useTranslation()

    const { data: stats, isLoading, isFetching } = useGetRoomTypeStats()
    console.log('stats', stats);

    const statsData = [
        {
            title: t('admin.roomTypes.stats.total'),
            value: stats?.totalRoomTypes ?? 0,
            prefix: <AppstoreOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!',
            suffix: '',
            isText: true
        },
        {
            title: t('admin.roomTypes.stats.avgPrice'),
            value: formatPrice(stats?.avgPricePerNight ?? 0),
            prefix: <DollarOutlined />,
            color: '#722ed1',
            bg: 'bg-purple-50! dark:bg-purple-900/20!',
            border: 'border-purple-200! dark:border-purple-800!',
            isText: true
        },
        {
            title: t('admin.roomTypes.stats.minPrice'),
            value: formatPrice(stats?.minPricePerNight ?? 0),
            prefix: <ArrowDownOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!',
            isText: true
        },
        {
            title: t('admin.roomTypes.stats.maxPrice'),
            value: formatPrice(stats?.maxPricePerNight ?? 0),
            prefix: <ArrowUpOutlined />,
            color: '#fa541c',
            bg: 'bg-orange-50! dark:bg-orange-900/20!',
            border: 'border-orange-200! dark:border-orange-800!',
            isText: true
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {statsData.map((stat, index) => (
                <Col xs={24} sm={12} lg={6} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        {stat.isText ? (
                            <div>
                                <div className="text-gray-600 dark:text-gray-400 text-sm mb-1">{stat.title}</div>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: stat.color, fontSize: 20 }}>{stat.prefix}</span>
                                    <span className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</span>
                                </div>
                            </div>
                        ) : (
                            <Statistic
                                title={<span className="text-gray-600 dark:text-gray-400">{stat.title}</span>}
                                value={stat.value}
                                prefix={stat.prefix}
                                valueStyle={{ color: stat.color, fontWeight: 700 }}
                                loading={isLoading || isFetching}
                            />
                        )}
                    </Card>
                </Col>
            ))}
        </Row>
    )
}

export default RoomTypeStats
