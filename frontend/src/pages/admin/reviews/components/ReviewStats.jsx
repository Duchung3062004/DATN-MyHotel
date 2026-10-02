import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import { MessageOutlined, StarFilled, LikeFilled, DislikeFilled } from '@ant-design/icons'
import { useGetReviewStats } from '../hooks'

const ReviewStats = () => {
    const { t } = useTranslation()

    const { data: ratings, isLoading, isFetching } = useGetReviewStats();

    const avgRating = ratings?.averageRating ?? 0;
    const fiveStar = ratings?.totalByStar?.['5'] ?? 0;
    const fourStar = ratings?.totalByStar?.['4'] ?? 0;
    const lowRating =
        (ratings?.totalByStar?.['1'] ?? 0) +
        (ratings?.totalByStar?.['2'] ?? 0) +
        (ratings?.totalByStar?.['3'] ?? 0);

    const stats = [
        {
            title: t('admin.reviews.stats.total'),
            value: ratings?.totalReviews || 0,
            prefix: <MessageOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!',
        },
        {
            title: t('admin.reviews.stats.avgRating'),
            value: avgRating,
            prefix: <StarFilled />,
            color: '#faad14',
            bg: 'bg-amber-50! dark:bg-amber-900/20!',
            border: 'border-amber-200! dark:border-amber-800!',
            suffix: '/5'
        },
        {
            title: t('admin.reviews.stats.fiveStar'),
            value: fiveStar,
            prefix: <LikeFilled />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!',
        },
        {
            title: t('admin.reviews.stats.fourStar'),
            value: fourStar,
            prefix: <StarFilled />,
            color: '#722ed1',
            bg: 'bg-purple-50! dark:bg-purple-900/20!',
            border: 'border-purple-200! dark:border-purple-800!',
        },
        {
            title: t('admin.reviews.stats.lowRating'),
            value: lowRating,
            prefix: <DislikeFilled />,
            color: '#ff4d4f',
            bg: 'bg-red-50! dark:bg-red-900/20!',
            border: 'border-red-200! dark:border-red-800!',
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {stats.map((stat, index) => (
                <Col xs={12} sm={12} lg={index < 2 ? 6 : 4} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        <Statistic
                            loading={isLoading || isFetching}
                            title={<span className="text-gray-600 dark:text-gray-400">{stat.title}</span>}
                            value={stat.value}
                            prefix={stat.prefix}
                            suffix={stat.suffix}
                            valueStyle={{ color: stat.color, fontWeight: 700 }}
                        />
                    </Card>
                </Col>
            ))}
        </Row>
    )
}

export default ReviewStats
