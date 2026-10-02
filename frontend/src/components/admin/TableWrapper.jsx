import { Table as AntTable } from 'antd'
import { forwardRef } from 'react'
import { DEFAULT_PAGINATION } from '../../utils/adminConstants'

const AdminTableWrapper = forwardRef(({
    columns,
    dataSource,
    loading = false,
    pagination = true,
    rowKey = 'id',
    className = '',
    ...props
}, ref) => {
    const paginationConfig = pagination ? {
        ...DEFAULT_PAGINATION,
        ...(typeof pagination === 'object' ? pagination : {})
    } : false

    return (
        <AntTable
            ref={ref}
            columns={columns}
            dataSource={dataSource}
            loading={loading}
            pagination={paginationConfig}
            rowKey={rowKey}
            className={`${className}`}
            scroll={{ x: 'max-content' }}
            size="middle"
            {...props}
        />
    )
})

AdminTableWrapper.displayName = 'AdminTableWrapper'

export default AdminTableWrapper
