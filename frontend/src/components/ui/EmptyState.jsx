import { Empty, Button } from 'antd'
import { useTranslation } from 'react-i18next'

const EmptyState = ({
  image,
  description,
  labelKey = 'common.noData',
  actionLabel,
  onAction,
  className = ''
}) => {
  const { t } = useTranslation()
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <Empty
        image={image}
        description={
          <span className="text-gray-600 dark:text-gray-400">
            {description ?? t(labelKey)}
          </span>
        }
        className="[&_.ant-empty-description]:text-gray-600! dark:[&_.ant-empty-description]:text-gray-400!"
      />
      {onAction && actionLabel && (
        <Button type="primary" onClick={onAction} className="mt-4! rounded-lg!">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
