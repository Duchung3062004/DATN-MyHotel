import { Modal as AntModal } from 'antd'
import { forwardRef } from 'react'

const AdminModalWrapper = forwardRef(({
    children,
    title,
    open,
    onCancel,
    onOk,
    okText = 'OK',
    cancelText = 'Cancel',
    loading = false,
    width = 520,
    className = '',
    ...props
}, ref) => {
    return (
        <AntModal
            ref={ref}
            title={title}
            open={open}
            onCancel={onCancel}
            onOk={onOk}
            okText={okText}
            cancelText={cancelText}
            confirmLoading={loading}
            width={width}
            className={className}
            destroyOnClose
            {...props}
        >
            {children}
        </AntModal>
    )
})

AdminModalWrapper.displayName = 'AdminModalWrapper'

export default AdminModalWrapper
