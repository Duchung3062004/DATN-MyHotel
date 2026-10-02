import { Button, Popconfirm, Tooltip } from "antd"
import { useTranslation } from "react-i18next"
import { ReloadOutlined, ExportOutlined, PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons"


export const RefreshButton = ({ onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Button variant='solid' color='green' icon={<ReloadOutlined />} onClick={onClick} loading={loading}>
            {t('admin.vouchers.toolbar.refresh')}
        </Button>
    )
}

export const ExportButton = ({ onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Button variant='solid' color='purple' icon={<ExportOutlined />} onClick={onClick} loading={loading}>
            {t('admin.vouchers.toolbar.export')}
        </Button>
    )
}

export const CreateButton = ({ onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Button variant='solid' color='primary' icon={<PlusOutlined />} onClick={onClick} loading={loading}>
            {t('common.create')}
        </Button>
    )
}

export const DeleteButton = ({ title, message, cancelText, onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Tooltip title={t(message)}>
            <Popconfirm
                title={t(title)}
                onConfirm={onClick}
                okText={t(message)}
                cancelText={t(cancelText)}
            >
                <Button variant='solid' color='danger' icon={<DeleteOutlined />} loading={loading} />
            </Popconfirm>
        </Tooltip>
    )
}

export const EditButton = ({ onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Tooltip title={t('common.edit')}>
            <Button variant='solid' color='orange' icon={<EditOutlined />} onClick={onClick} loading={loading} />
        </Tooltip>
    )
}

export const ViewButton = ({ onClick, loading }) => {
    const { t } = useTranslation()
    return (
        <Tooltip title={t('common.view')}>
            <Button variant='solid' color='primary' icon={<EyeOutlined />} onClick={onClick} loading={loading} />
        </Tooltip>
    )
}