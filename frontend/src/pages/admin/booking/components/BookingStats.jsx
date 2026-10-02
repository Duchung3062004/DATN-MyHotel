import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { CalendarOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, DollarOutlined } from '@ant-design/icons'
const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const BookingStats = ({ bookings }) => {
    const { t } = useTranslation()

    const pending = bookings.filter(b => b.status === 'PENDING').length
    const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length
    const cancelled = bookings.filter(b => b.status === 'CANCELLED').length
    const totalRevenue = bookings
        .filter(b => b.status !== 'CANCELLED')
        .reduce((sum, b) => sum + (parseFloat(b.totalPrice) || 0), 0)

    const stats = [
        {
            title: t('admin.bookings.stats.total'),
            value: bookings.length,
            prefix: <CalendarOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            border: 'border-blue-200 dark:border-blue-800'
        },
        {
            title: t('admin.bookings.stats.pending'),
            value: pending,
            prefix: <ClockCircleOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50 dark:bg-amber-900/20',
            border: 'border-amber-200 dark:border-amber-800'
        },
        {
            title: t('admin.bookings.stats.confirmed'),
            value: confirmed,
            prefix: <CheckCircleOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50 dark:bg-green-900/20',
            border: 'border-green-200 dark:border-green-800'
        },
        {
            title: t('admin.bookings.stats.cancelled'),
            value: cancelled,
            prefix: <CloseCircleOutlined />,
            color: '#ff4d4f',
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-200 dark:border-red-800'
        },
        {
            title: t('admin.bookings.stats.totalRevenue'),
            value: formatPrice(totalRevenue),
            prefix: <DollarOutlined />,
            color: '#722ed1',
            bg: 'bg-purple-50 dark:bg-purple-900/20',
            border: 'border-purple-200 dark:border-purple-800',
            isText: true
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {stats.map((stat, index) => (
                <Col xs={12} sm={12} lg={index === 4 ? 8 : 4} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        {stat.isText ? (
                            <div>
                                <div className="text-gray-600 dark:text-gray-400 text-sm mb-1">{stat.title}</div>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: stat.color, fontSize: 20 }}>{stat.prefix}</span>
                                    <span className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</span>
                                </div>
                            </div>
                        ) : (
                            <Statistic
                                title={<span className="text-gray-600 dark:text-gray-400">{stat.title}</span>}
                                value={stat.value}
                                prefix={stat.prefix}
                                valueStyle={{ color: stat.color, fontWeight: 700 }}
                            />
                        )}
                    </Card>
                </Col>
            ))}
        </Row>
    )
}

export default BookingStats
