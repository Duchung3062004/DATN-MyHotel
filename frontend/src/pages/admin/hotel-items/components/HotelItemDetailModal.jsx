import React from 'react'
import { Modal, Button, Descriptions, Tag, Divider, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    ShoppingOutlined,
    DollarOutlined,
    HomeOutlined,
    EnvironmentOutlined,
    InboxOutlined,
    ToolOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const formatPrice = (value) => {
    if (value == null || value === '') return '—'
    const n = parseFloat(String(value).replace(/,/g, ''))
    if (Number.isNaN(n)) return '—'
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

const HotelItemDetailModal = ({ visible, item, onClose, onEdit }) => {
    const { t } = useTranslation()

    if (!item) return null

    const supply = item.supplyItem
    const itemType = supply?.itemType ?? 'PRODUCT'
    const displayName = supply?.name ?? '—'
    const displayUnit = supply?.unit ?? '—'

    const costRaw = item.costPrice
    const cost = costRaw != null && costRaw !== '' ? parseFloat(costRaw) : NaN
    const sell = parseFloat(item.sellPrice) || 0
    const hasCost = !Number.isNaN(cost) && cost > 0
    const margin = hasCost ? (((sell - cost) / cost) * 100).toFixed(0) : null
    const profit = hasCost ? sell - cost : null

    const headerGradient =
        itemType === 'PRODUCT'
            ? 'bg-gradient-to-r from-purple-500 to-indigo-600'
            : itemType === 'SERVICE'
              ? 'bg-gradient-to-r from-cyan-500 to-teal-600'
              : 'bg-gradient-to-r from-orange-500 to-amber-600'

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <ShoppingOutlined className="text-blue-600!" />
                    <span>{t('admin.hotelItems.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.hotelItems.detail.close')}
                </Button>,
                <Button
                    key="edit"
                    type="primary"
                    onClick={() => {
                        onClose()
                        onEdit(item)
                    }}
                >
                    {t('admin.hotelItems.detail.edit')}
                </Button>
            ]}
            width={720}
        >
            <div className="space-y-6">
                <div className={['rounded-2xl p-6 text-white', headerGradient].join(' ')}>
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                                {itemType === 'PRODUCT' ? (
                                    <InboxOutlined className="text-3xl" />
                                ) : itemType === 'SERVICE' ? (
                                    <ToolOutlined className="text-3xl" />
                                ) : (
                                    <DollarOutlined className="text-3xl" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <div className="text-2xl font-bold truncate">{displayName}</div>
                                <div className="flex items-center gap-2 mt-1 opacity-80 flex-wrap">
                                    <Tag
                                        color={
                                            itemType === 'PRODUCT'
                                                ? 'purple'
                                                : itemType === 'SERVICE'
                                                  ? 'cyan'
                                                  : 'orange'
                                        }
                                        className="text-white font-medium"
                                    >
                                        {t(`admin.hotelItems.itemType.${itemType}`)}
                                    </Tag>
                                    <span>· {displayUnit}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right shrink-0">
                            <div className="text-sm opacity-80">{t('admin.hotelItems.detail.sellPrice')}</div>
                            <div className="text-3xl font-bold">{formatPrice(sell)}</div>
                            {margin != null ? (
                                <Tag color={Number(margin) >= 100 ? 'green' : 'orange'} className="mt-1 font-bold">
                                    +{margin}% {t('admin.hotelItems.detail.margin')}
                                </Tag>
                            ) : (
                                <Tag className="mt-1 font-bold">{t('admin.hotelItems.detail.marginNotApplicable')}</Tag>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            {t('admin.hotelItems.detail.costPrice')}
                        </div>
                        <div className="text-xl font-bold text-gray-700 dark:text-gray-200 mt-1">
                            {hasCost ? formatPrice(cost) : t('admin.hotelItems.detail.noCost')}
                        </div>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            {t('admin.hotelItems.detail.sellPrice')}
                        </div>
                        <div className="text-xl font-bold text-green-600 mt-1">{formatPrice(sell)}</div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            {t('admin.hotelItems.detail.margin')}
                        </div>
                        <div className="text-xl font-bold text-blue-600 mt-1">
                            {profit != null ? `+${formatPrice(profit)}` : '—'}
                        </div>
                    </div>
                </div>

                <Divider />

                <div>
                    <Title level={5}>{t('admin.hotelItems.detail.basicInfo')}</Title>
                    <Descriptions column={2} bordered size="small">
                        <Descriptions.Item label={t('admin.hotelItems.detail.name')}>
                            {displayName}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.hotelItems.detail.itemType')}>
                            <Tag color={itemType === 'PRODUCT' ? 'purple' : itemType === 'SERVICE' ? 'cyan' : 'orange'}>
                                {t(`admin.hotelItems.itemType.${itemType}`)}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.hotelItems.detail.unit')}>
                            {displayUnit}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.hotelItems.detail.status')}>
                            <Tag color={item.isActive ? 'success' : 'default'}>
                                {t(`admin.hotelItems.status.${item.isActive ? 'active' : 'inactive'}`)}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.hotelItems.detail.createdAt')}>
                            {item.createdAt ? dayjs(item.createdAt).format('DD/MM/YYYY HH:mm') : '—'}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                {supply && (
                    <>
                        <Divider />
                        <div>
                            <Title level={5}>{t('admin.hotelItems.detail.supplyInfo')}</Title>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {t('admin.hotelItems.detail.supplyName')}
                                        </div>
                                        <div className="font-semibold text-gray-900 dark:text-white">
                                            {supply.name}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {t('admin.hotelItems.detail.supplyCategory')}
                                        </div>
                                        <div className="font-semibold text-gray-900 dark:text-white">
                                            {supply.category ?? '—'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {t('admin.hotelItems.detail.supplyUnit')}
                                        </div>
                                        <div className="font-semibold text-gray-900 dark:text-white">
                                            {supply.unit ?? '—'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {item.hotel && (
                    <>
                        <Divider />
                        <div>
                            <Title level={5}>{t('admin.hotelItems.detail.hotelInfo')}</Title>
                            <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center shrink-0">
                                    <HomeOutlined className="text-xl text-blue-600" />
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900 dark:text-white">
                                        {item.hotel.name}
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <EnvironmentOutlined className="text-xs" />
                                        {item.hotel.address}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    )
}

export default HotelItemDetailModal
