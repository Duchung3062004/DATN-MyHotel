import { Select } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { selectUser } from '@/store/slices/authSlice'
import apiClient from '@/utils/http'
import { API_BASE_URL } from '@/constants'

const HotelSelect = ({ style, placeholder, operational = false, ...props }) => {
  const { t } = useTranslation()
  const user = useSelector(selectUser)
  const { data, isLoading, isError } = useQuery({
    queryKey: ['hotel-options', operational ? user?.id : 'public'],
    queryFn: async () => {
      const path = operational ? '/hotel-staff/my-hotels' : '/hotels?limit=100'
      const response = await apiClient.get(API_BASE_URL + path)
      return response.data.data.items.map(({ id, name }) => ({ label: name, value: id }))
    },
    refetchOnWindowFocus: true
  })
  return (
    <Select
      allowClear showSearch optionFilterProp="label"
      style={{ width: '100%', ...style }}
      placeholder={placeholder || t('select.hotel', 'Chọn khách sạn')}
      {...props}
      {...('value' in props ? { value: props.value?.id ?? props.value } : {})}
      loading={isLoading}
      options={data || []}
      status={isError ? 'error' : undefined}
      notFoundContent={isError ? t('common.messages.loadError', 'Không tải được khách sạn')
        : operational ? t('admin.bookings.roomPicker.noAssignment', 'Chưa có khách sạn được phân công') : undefined}
    />
  )
}

export default HotelSelect
