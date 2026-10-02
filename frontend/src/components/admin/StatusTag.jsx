import { Tag } from 'antd'
import { STATUS_COLORS, STATUS_TEXT } from '../../utils/adminConstants'

const AdminStatusTag = ({ status, type = 'status' }) => {
    const getColor = () => {
        if (type === 'status') {
            return STATUS_COLORS[status] || 'default'
        }
        return STATUS_COLORS[status] || 'default'
    }

    const getText = () => {
        if (type === 'status') {
            return STATUS_TEXT[status] || status
        }
        return STATUS_TEXT[status] || status
    }

    return (
        <Tag color={getColor()}>
            {getText()}
        </Tag>
    )
}

export default AdminStatusTag
