import React from 'react'
import { Table, Avatar, Tag, Space, Button, Tooltip, Popconfirm } from 'antd'
import { useTranslation } from 'react-i18next'
import { EyeOutlined, EditOutlined, DeleteOutlined, UserOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const UserTable = ({ users, loading, pagination, onTableChange, onViewDetail, onEdit, onDelete }) => {
    const { t } = useTranslation()

    const columns = [
        {
            title: t('admin.users.table.userInfo'),
            key: 'user',
            width: 320,
            render: (_, record) => (
                <div className="flex items-center space-x-3">
                    <Avatar
                        size={48}
                        icon={<UserOutlined />}
                        className="bg-blue-500! me-2!"
                    />
                    <div>
                        <div className="font-semibold text-gray-900 dark:text-gray-100">{record?.fullName}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                            <MailOutlined className="mr-1!" />
                            {record?.email}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                            <PhoneOutlined className="mr-1!" />
                            {record?.phone}
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.users.table.role'),
            key: 'role',
            width: 140,
            render: (_, record) => {
                const roleName = record?.role?.name || record?.roleName || '-'
                const roleColorMap = {
                    Admin: 'red',
                    Staff: 'blue',
                    Customer: 'green'
                }
                return <Tag color={roleColorMap[roleName] || 'default'}>{roleName}</Tag>
            }
        },
        {
            title: t('admin.users.table.createdAt'),
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 150,
            render: (date) => date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'
        },
        {
            title: t('admin.users.table.updatedAt'),
            dataIndex: 'updatedAt',
            key: 'updatedAt',
            width: 150,
            render: (date) => date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'
        },
        {
            title: t('admin.users.table.actions'),
            key: 'actions',
            width: 120,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <Tooltip title={t('admin.users.actions.view')}>
                        <Button
                            variant='solid'
                            color='primary'
                            icon={<EyeOutlined />}
                            onClick={() => onViewDetail(record)}
                        />
                    </Tooltip>
                    <Tooltip title={t('admin.users.actions.edit')}>
                        <Button
                            variant='solid'
                            color='orange'
                            icon={<EditOutlined />}
                            onClick={() => onEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title={t('admin.users.actions.delete')}>
                        <Popconfirm
                            title={t('admin.users.confirm.deleteTitle')}
                            onConfirm={() => onDelete(record.id)}
                            okText={t('admin.users.confirm.deleteOk')}
                            cancelText={t('admin.users.confirm.deleteCancel')}
                        >
                            <Button
                                variant='solid'
                                color='danger'
                                icon={<DeleteOutlined />}
                            />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={users}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1200 }}
            pagination={{
                current: pagination?.current ?? 1,
                total: pagination?.total ?? users?.length ?? 0,
                pageSize: pagination?.pageSize ?? 10,
                showSizeChanger: true,
                showQuickJumper: true,
                onChange: (page, pageSize) => onTableChange?.(page, pageSize),
            }}
        />
    )
}

export default UserTable
