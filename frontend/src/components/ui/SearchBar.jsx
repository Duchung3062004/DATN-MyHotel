import { Input } from 'antd'
import { FiSearch } from 'react-icons/fi'

const { Search } = Input

const SearchBar = ({
  placeholder,
  onSearch,
  value,
  onChange,
  allowClear = true,
  className = '',
  size = 'large',
  ...rest
}) => {
  return (
    <Search
      placeholder={placeholder}
      onSearch={onSearch}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      allowClear={allowClear}
      size={size}
      prefix={<FiSearch className="text-gray-400" />}
      className={`rounded-lg! ${className}`}
      classNames={{ input: '!rounded-lg' }}
      {...rest}
    />
  )
}

export default SearchBar
