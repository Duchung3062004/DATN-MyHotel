import { Drawer as AntDrawer } from 'antd'
import { forwardRef } from 'react'

const AdminDrawerWrapper = forwardRef(({
    children,
    title,
    open,
    onClose,
    width = 720,
    className = '',
    ...props
}, ref) => {
    return (
        <AntDrawer
            ref={ref}
            title={title}
            open={open}
            onClose={onClose}
            width={width}
            className={className}
            destroyOnClose
            {...props}
        >
            {children}
        </AntDrawer>
    )
})

AdminDrawerWrapper.displayName = 'AdminDrawerWrapper'

export default AdminDrawerWrapper
