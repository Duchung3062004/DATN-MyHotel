import React from 'react'
import { Modal } from 'antd'
import { useTranslation } from 'react-i18next'

const RecordDetailModal = ({ open, onClose, record }) => {
    const { t } = useTranslation()
    return (
        <Modal title={t('warehouse.recordDetail.title')} open={open} onCancel={onClose} onOk={onClose} width={760}>
            <pre className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-xs overflow-auto max-h-96">
                {JSON.stringify(record ?? {}, null, 2)}
            </pre>
        </Modal>
    )
}

export default RecordDetailModal
