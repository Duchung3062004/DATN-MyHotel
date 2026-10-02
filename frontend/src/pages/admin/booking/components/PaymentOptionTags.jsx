import React from 'react'

const colorClassMap = {
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    blue: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    purple: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    orange: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    red: 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300',
    gray: 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
}

const PaymentOptionTags = ({ options, value, onChange }) => {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const active = value === option.value
                const colorClass = colorClassMap[option.color] || colorClassMap.gray

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${active
                            ? `${colorClass} shadow-sm`
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
                            }`}
                    >
                        {option.label}
                    </button>
                )
            })}
        </div>
    )
}

export default PaymentOptionTags
