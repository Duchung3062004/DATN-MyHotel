import React, { useEffect, useState } from 'react'
import { Select, Spin } from 'antd'
import _ from 'lodash'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

const debouncedLoadSupplyItems = _.debounce((inputValue, callback) => {
    apiClient
        .get(`${API_BASE_URL}/supply-items`, {
            params: {
                limit: 100,
                search: inputValue || ''
            }
        })
        .then((response) => {
            const items = (response.data?.data?.items || []).map((item) => ({
                label: item.name,
                value: item.id,
                ...item
            }))
            callback(items)
        })
        .catch(() => callback([]))
}, 300)

const SupplyItemSelect = ({ value, onChange, style, disabled, placeholder = 'Select supply item' }) => {
    const [options, setOptions] = useState([])
    const [loading, setLoading] = useState(false)

    const loadOptions = (search) => {
        setLoading(true)
        debouncedLoadSupplyItems(search, (data) => {
            setOptions(data)
            setLoading(false)
        })
    }

    useEffect(() => {
        loadOptions('')
    }, [])

    return (
        <Select
            value={value}
            onChange={onChange}
            onSearch={loadOptions}
            options={options}
            disabled={disabled}
            loading={loading}
            notFoundContent={loading ? <Spin size="small" /> : null}
            filterOption={false}
            allowClear
            showSearch
            placeholder={placeholder}
            style={{ width: '100%', ...style }}
            optionLabelProp="label"
        />
    )
}

export default SupplyItemSelect
