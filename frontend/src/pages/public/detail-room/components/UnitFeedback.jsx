import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, Typography, Rate, Avatar, Tag, Divider, Empty } from 'antd'
import { UserOutlined, MessageOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { motion as Motion } from 'framer-motion'

const { Title, Text, Paragraph } = Typography

const UnitFeedback = () => {
    const { t } = useTranslation()

    // Mock feedback data
    const mockFeedbacks = [
        {
            id: 1,
            resident_name: 'Nguyễn Văn A',
            resident_avatar: null,
            type: 'SUGGEST',
            content: 'Tòa nhà rất đẹp và hiện đại. Dịch vụ bảo vệ 24/7 rất tốt, an ninh tuyệt vời. Khu vực xung quanh có nhiều tiện ích như siêu thị, trường học, bệnh viện.',
            rating: 5,
            status: 'RESOLVED',
            created_at: '2024-01-15',
            building_amenities: ['Bảo vệ 24/7', 'Thang máy hiện đại', 'Khu vui chơi trẻ em', 'Gym']
        },
        {
            id: 2,
            resident_name: 'Trần Thị B',
            resident_avatar: null,
            type: 'COMPLAINT',
            content: 'Thang máy đôi khi bị trục trặc, cần được bảo trì thường xuyên hơn. Tuy nhiên, ban quản lý đã xử lý nhanh chóng.',
            rating: 4,
            status: 'RESOLVED',
            created_at: '2024-01-10',
            building_amenities: ['Bảo vệ 24/7', 'Thang máy', 'Dịch vụ bảo trì']
        },
        {
            id: 3,
            resident_name: 'Lê Văn C',
            resident_avatar: null,
            type: 'SUGGEST',
            content: 'Chất lượng căn hộ rất tốt, thiết kế hiện đại. Khu vực yên tĩnh, phù hợp cho gia đình có con nhỏ. Giá cả hợp lý so với vị trí.',
            rating: 5,
            status: 'OPEN',
            created_at: '2024-01-20',
            building_amenities: ['Thiết kế hiện đại', 'Khu vực yên tĩnh', 'Phù hợp gia đình']
        },
        {
            id: 4,
            resident_name: 'Phạm Thị D',
            resident_avatar: null,
            type: 'SUGGEST',
            content: 'Hệ thống an ninh rất tốt, camera giám sát 24/7. Khu vực xung quanh có nhiều tiện ích, gần trường học và bệnh viện.',
            rating: 5,
            status: 'IN_PROGRESS',
            created_at: '2024-01-18',
            building_amenities: ['Hệ thống an ninh', 'Camera giám sát', 'Tiện ích xung quanh']
        }
    ]

    const getStatusColor = (status) => {
        switch (status) {
            case 'OPEN':
                return 'blue'
            case 'IN_PROGRESS':
                return 'orange'
            case 'RESOLVED':
                return 'green'
            case 'CLOSED':
                return 'gray'
            default:
                return 'default'
        }
    }

    const getStatusText = (status) => {
        switch (status) {
            case 'OPEN':
                return 'Mở'
            case 'IN_PROGRESS':
                return 'Đang xử lý'
            case 'RESOLVED':
                return 'Đã giải quyết'
            case 'CLOSED':
                return 'Đã đóng'
            default:
                return status
        }
    }

    const getTypeText = (type) => {
        switch (type) {
            case 'SUGGEST':
                return 'Góp ý'
            case 'COMPLAINT':
                return 'Khiếu nại'
            default:
                return type
        }
    }

    const getTypeColor = (type) => {
        switch (type) {
            case 'SUGGEST':
                return 'green'
            case 'COMPLAINT':
                return 'red'
            default:
                return 'default'
        }
    }

    const loopedFeedbacks = useMemo(() => mockFeedbacks.concat(mockFeedbacks), [])
    const trackRef = useRef(null)
    const [loopDistance, setLoopDistance] = useState(0)

    useEffect(() => {
        const measure = () => {
            if (!trackRef.current) return
            const totalWidth = trackRef.current.scrollWidth
            setLoopDistance(totalWidth / 2)
        }
        measure()
        window.addEventListener('resize', measure)
        return () => window.removeEventListener('resize', measure)
    }, [])

    return (
        <Card className="shadow-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <Title level={3} className="mb-6 text-gray-800 dark:text-gray-200">
                {t('unit.detail.feedback') || 'Đánh giá từ cư dân'}
            </Title>

            {mockFeedbacks.length > 0 ? (
                <div className="relative overflow-hidden">
                    <Motion.div
                        ref={trackRef}
                        className="flex gap-4 py-2 will-change-transform"
                        animate={loopDistance ? { x: [0, -loopDistance] } : { x: 0 }}
                        transition={{ duration: loopDistance ? Math.max(14, loopDistance / 70) : 20, ease: 'linear', repeat: Infinity }}
                    >
                        {loopedFeedbacks.map((feedback, idx) => (
                            <div key={`${feedback.id}-${idx}`} className="shrink-0 w-[360px]">
                                <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-700 h-full">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <Avatar
                                                size={40}
                                                icon={<UserOutlined />}
                                                src={feedback.resident_avatar}
                                                className="bg-blue-500"
                                            />
                                            <div>
                                                <Text strong className="text-gray-800 dark:text-gray-200">
                                                    {feedback.resident_name}
                                                </Text>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Rate disabled value={feedback.rating} className="text-sm" />
                                                    <Text type="secondary" className="text-xs text-gray-500 dark:text-gray-400">
                                                        {feedback.created_at}
                                                    </Text>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Tag color={getTypeColor(feedback.type)} className="text-xs">
                                                {getTypeText(feedback.type)}
                                            </Tag>
                                            <Tag color={getStatusColor(feedback.status)} className="text-xs">
                                                {getStatusText(feedback.status)}
                                            </Tag>
                                        </div>
                                    </div>
                                    <Paragraph className="text-gray-700 dark:text-gray-300 mb-3 line-clamp-5">
                                        {feedback.content}
                                    </Paragraph>
                                    {feedback.building_amenities && feedback.building_amenities.length > 0 && (
                                        <div className="mt-3">
                                            <Text strong className="text-sm text-gray-600 dark:text-gray-400 block mb-2">
                                                Điểm nổi bật:
                                            </Text>
                                            <div className="flex flex-wrap gap-1">
                                                {feedback.building_amenities.map((amenity, index) => (
                                                    <Tag key={index} color="blue" className="text-xs">
                                                        {amenity}
                                                    </Tag>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </Motion.div>
                </div>
            ) : (
                <Empty
                    image={<MessageOutlined className="text-4xl text-gray-300" />}
                    description={
                        <div className="text-center">
                            <Text className="text-gray-500">
                                {t('unit.detail.noFeedback') || 'Chưa có đánh giá nào từ cư dân'}
                            </Text>
                        </div>
                    }
                />
            )}

            <Divider />

            <div className="text-center">
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircleOutlined className="mr-1" />
                    {t('unit.detail.feedbackNote') || 'Đánh giá được xác thực từ cư dân thực tế'}
                </Text>
            </div>
        </Card>
    )
}

export default UnitFeedback
