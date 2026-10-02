import { useTranslation } from 'react-i18next'

const FilterPanel = ({ children, title, onReset, className = '' }) => {
  const { t } = useTranslation()

  return (
    <div className={`rounded-xl bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
      {title && (
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
      )}
      {children}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="w-full mt-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
        >
          {t('common.reset')}
        </button>
      )}
    </div>
  )
}

export default FilterPanel
