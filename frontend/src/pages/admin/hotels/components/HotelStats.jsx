import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, CarOutlined, CloseCircleOutlined } from '@ant-design/icons'
import { useGetHotelStats } from '../hooks'

const HotelStats = () => {
    const { t } = useTranslation()

    const { data: stats, isLoading, isFetching } = useGetHotelStats()

    const statsData = [
        {
            title: t('admin.hotels.stats.total'),
            value: stats?.totalHotels ?? 0,
            prefix: <HomeOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!',
        },
        {
            title: t('admin.hotels.stats.withParking'),
            value: stats?.hotelsWithParking ?? 0,
            prefix: <CarOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!',
        },
        {
            title: t('admin.hotels.stats.noParking'),
            value: stats?.hotelsWithoutParking ?? 0,
            prefix: <CloseCircleOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50! dark:bg-amber-900/20!',
            border: 'border-amber-200! dark:border-amber-800!',
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {statsData.map((stat, index) => (
                <Col xs={24} sm={8} key={index}>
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

export default HotelStats
