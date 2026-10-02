import React from 'react'
import { Button } from 'antd'
import { SaveOutlined, UndoOutlined } from '@ant-design/icons'

const SettingActionButtons = ({ loading, onReset, onSubmit }) => {
    return (
        <div className="flex justify-end space-x-4 mt-6 pt-6 border-t">
            <Button onClick={onReset}>
                <UndoOutlined />
                Khôi phục
            </Button>
            <Button type="primary" loading={loading} onClick={onSubmit}>
                <SaveOutlined />
                Lưu cài đặt
            </Button>
        </div>
    )
}

export default SettingActionButtons
