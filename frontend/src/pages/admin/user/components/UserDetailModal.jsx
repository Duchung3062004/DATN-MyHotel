import React from 'react'
import { Modal, Button, Avatar, Typography, Divider, Descriptions, Tag, Badge, Row, Col, Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { UserOutlined, MailOutlined, PhoneOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title, Text } = Typography

const UserDetailModal = ({ visible, user, onClose, onEdit }) => {
    const { t } = useTranslation()

    if (!user) return null

    return (
        <Modal
            title={
                <div className="flex items-center space-x-2">
                    <UserOutlined />
                    <span>{t('admin.users.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.users.detail.close')}
                </Button>,
                <Button key="edit" type="primary" onClick={() => {
                    onClose()
                    onEdit(user)
                }}>
                    {t('admin.users.detail.edit')}
                </Button>
            ]}
            width={800}
        >
            <div className="space-y-6">
                <div className="flex items-center space-x-4">
                    <Avatar size={80} icon={<UserOutlined />} className="bg-blue-500! me-2!" />
                    <div>
                        <Title level={3} className="mb-2!">{user.fullName}</Title>
                        <div className="space-y-1">
                            <div className="flex items-center">
                                <MailOutlined className="mr-2 text-gray-500!" />
                                <Text>{user?.email}</Text>
                            </div>
                            <div className="flex items-center">
                                <PhoneOutlined className="mr-2 text-gray-500!" />
                                <Text>{user?.phone}</Text>
                            </div>
                            <div className="flex items-center">
                                <CalendarOutlined className="mr-2 text-gray-500!" />
                                <Text>
                                    {t('admin.users.detail.createdAt')}: {user?.createdAt ? dayjs(user?.createdAt).format('DD/MM/YYYY HH:mm') : '-'}
                                </Text>
                            </div>
                        </div>
                    </div>
                </div>

                <Divider />

                <Descriptions column={2} bordered>
                    <Descriptions.Item label={t('admin.users.table.role')} span={1}>
                        <Tag color="blue">{user?.role?.name || '-'}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.roleDescription')} span={1}>
                        {user?.role?.description || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.roleStatus')} span={1}>
                        <Badge
                            status={user?.role?.isActive ? 'success' : 'default'}
                            text={user?.role?.isActive ? t('admin.users.detail.active') : t('admin.users.detail.inactive')}
                        />
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.userId')} span={1}>
                        {user?.id || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.roleId')} span={1}>
                        {user?.role_id || '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.createdAt')} span={1}>
                        {user?.createdAt ? dayjs(user?.createdAt).format('DD/MM/YYYY HH:mm') : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('admin.users.detail.updatedAt')} span={1}>
                        {user?.updatedAt ? dayjs(user?.updatedAt).format('DD/MM/YYYY HH:mm') : '-'}
                    </Descriptions.Item>
                </Descriptions>

                <Divider />

                <Row gutter={16}>
                    <Col xs={24} md={12}>
                        <Card size="small">
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label={t('admin.users.detail.roleName')}>
                                    {user?.role?.name || '-'}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.users.table.email')}>
                                    {user?.email || '-'}
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    </Col>
                    <Col xs={24} md={12}>
                        <Card size="small">
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label={t('admin.users.table.phone')}>
                                    {user?.phone || '-'}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.users.detail.deletedAt')}>
                                    {user?.deletedAt ? dayjs(user?.deletedAt).format('DD/MM/YYYY HH:mm') : '-'}
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    </Col>
                </Row>
            </div>
        </Modal>
    )
}

export default UserDetailModal
