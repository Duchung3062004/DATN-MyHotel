import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { ShoppingOutlined, InboxOutlined, ToolOutlined, CheckCircleOutlined, StopOutlined, DollarOutlined } from '@ant-design/icons'
import { useGetHotelItemStats } from '../hooks'

const HotelItemStats = () => {
    const { t } = useTranslation()
    const { data: stats, isLoading, isFetching } = useGetHotelItemStats()

    console.log('stats', stats);

    const statsData = [
        {
            title: t('admin.hotelItems.stats.total'),
            value: stats?.totalItems ?? 0,
            prefix: <ShoppingOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!'
        },
        {
            title: t('admin.hotelItems.stats.products'),
            value: stats?.itemsByType?.PRODUCT ?? 0,
            prefix: <InboxOutlined />,
            color: '#722ed1',
            bg: 'bg-purple-50! dark:bg-purple-900/20!',
            border: 'border-purple-200! dark:border-purple-800!'
        },
        {
            title: t('admin.hotelItems.stats.services'),
            value: stats?.itemsByType?.SERVICE ?? 0,
            prefix: <ToolOutlined />,
            color: '#13c2c2',
            bg: 'bg-cyan-50! dark:bg-cyan-900/20!',
            border: 'border-cyan-200! dark:border-cyan-800!'
        },
        {
            title: t('admin.hotelItems.stats.fees'),
            value: stats?.itemsByType?.FEE ?? 0,
            prefix: <DollarOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50! dark:bg-amber-900/20!',
            border: 'border-amber-200! dark:border-amber-800!'
        },
        {
            title: t('admin.hotelItems.stats.active'),
            value: stats?.activeItems ?? 0,
            prefix: <CheckCircleOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!'
        },
        {
            title: t('admin.hotelItems.stats.inactive'),
            value: stats?.inactiveItems ?? 0,
            prefix: <StopOutlined />,
            color: '#ff4d4f',
            bg: 'bg-red-50! dark:bg-red-900/20!',
            border: 'border-red-200! dark:border-red-800!'
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {statsData.map((stat, index) => (
                <Col xs={24} sm={12} lg={4} key={index}>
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

export default HotelItemStats
