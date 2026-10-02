import { Breadcrumb, Typography, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { ADMIN_ROUTES } from '../../constants'

const { Title } = Typography

const AdminPageHeader = ({ title, subtitle, actions, showBreadcrumb = true, className = '' }) => {
    const { t } = useTranslation()
    const location = useLocation()

    const getBreadcrumbItems = () => {
        const pathSegments = location.pathname.split('/').filter(Boolean)
        const items = []

        // Add home
        items.push({
            title: t('pages.home'),
            href: '/'
        })

        // Add admin
        items.push({
            title: 'Admin',
            href: ADMIN_ROUTES.DASHBOARD
        })

        // Add path segments
        let currentPath = '/admin'
        pathSegments.slice(1).forEach((segment, index) => {
            currentPath += `/${segment}`

            // Get translation key for segment
            let title = segment
            if (segment === 'dashboard') title = t('nav.dashboard')
            else if (segment === 'users') title = t('nav.users')
            else if (segment === 'rooms') title = t('nav.rooms')
            else if (segment === 'bills') title = t('nav.bills')
            else if (segment === 'meter-readings') title = t('nav.meterReadings')
            else if (segment === 'tickets') title = t('nav.tickets')
            else if (segment === 'payroll') title = t('nav.payroll')
            else if (segment === 'settings') title = t('nav.settings')
            else if (segment === 'profile') title = t('admin.profile.title')
            else if (segment === 'leads') title = 'Leads'
            // else if (segment === 'notifications') title = 'Notifications'
            else if (segment === 'audit-logs') title = 'Audit Logs'

            items.push({
                title,
                href: index === pathSegments.length - 2 ? undefined : currentPath
            })
        })

        return items
    }

    return (
        <div className={`mb-6 ${className}`}>
            {showBreadcrumb && (
                <Breadcrumb
                    items={getBreadcrumbItems()}
                    className="mb-4"
                />
            )}

            <div className="flex items-center justify-between">
                <div>
                    <Title level={2} className="mb-2!">
                        {title}
                    </Title>
                    {subtitle && (
                        <p className="text-gray-600 dark:text-gray-400 text-base">{subtitle}</p>
                    )}
                </div>

                {actions && (
                    <Space>
                        {actions}
                    </Space>
                )}
            </div>
        </div>
    )
}

export default AdminPageHeader
