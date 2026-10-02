import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    GiftOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ClockCircleOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'

const VoucherStats = ({ vouchers }) => {
    const { t } = useTranslation()
    const now = dayjs()

    const activeCount = vouchers.filter(v => v.isActive && dayjs(v.endAt).isAfter(now)).length
    const inactiveCount = vouchers.filter(v => !v.isActive).length
    const expiredCount = vouchers.filter(v => v.isActive && dayjs(v.endAt).isBefore(now)).length

    const stats = [
        {
            title: t('admin.vouchers.stats.total'),
            value: vouchers.length,
            prefix: <GiftOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            border: 'border-blue-200 dark:border-blue-800'
        },
        {
            title: t('admin.vouchers.stats.active'),
            value: activeCount,
            prefix: <CheckCircleOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50 dark:bg-green-900/20',
            border: 'border-green-200 dark:border-green-800'
        },
        {
            title: t('admin.vouchers.stats.inactive'),
            value: inactiveCount,
            prefix: <CloseCircleOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50 dark:bg-amber-900/20',
            border: 'border-amber-200 dark:border-amber-800'
        },
        {
            title: t('admin.vouchers.stats.expired'),
            value: expiredCount,
            prefix: <ClockCircleOutlined />,
            color: '#f5222d',
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-200 dark:border-red-800'
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {stats.map((stat, index) => (
                <Col xs={24} sm={12} lg={6} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        <Statistic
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

export default VoucherStats
