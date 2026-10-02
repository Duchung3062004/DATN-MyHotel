import React from 'react'
import { Select } from 'antd'

const FilterSelect = ({
    value,
    onChange,
    options = [],
    placeholder,
    disabled,
    loading,
    allowClear = false,
    showSearch = false,
    style,
    prefix,
    ...rest
}) => {
    return (
        <Select
            prefix={prefix}
            value={value}
            onChange={onChange}
            options={options}
            placeholder={placeholder}
            disabled={disabled}
            loading={loading}
            allowClear={allowClear}
            showSearch={showSearch}
            optionFilterProp="label"
            style={{ width: 180, ...style }}
            {...rest}
        />
    )
}

export default FilterSelect
