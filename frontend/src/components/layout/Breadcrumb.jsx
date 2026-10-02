import { Breadcrumb as AntBreadcrumb } from 'antd'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../utils/constants'

const Breadcrumb = () => {
  const { t } = useTranslation()
  const location = useLocation()

  const getBreadcrumbItems = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean)
    const items = []

    // Add home
    items.push({
      title: t('pages.home'),
      href: ROUTES.HOME
    })

    // Add path segments
    let currentPath = ''
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`

      // Skip auth segment
      if (segment === 'auth') return

      // Get translation key for segment
      let title = segment
      if (segment === 'resident') title = t('nav.dashboard')
      else if (segment === 'admin') title = t('nav.dashboard')
      else if (segment === 'guard') title = t('nav.attendance')
      else if (segment === 'cleaner') title = t('nav.tasks')
      else if (segment === 'technician') title = t('nav.tickets')
      else if (segment === 'dashboard') title = t('nav.dashboard')
      else if (segment === 'bills') title = t('nav.bills')
      else if (segment === 'tickets') title = t('nav.tickets')
      else if (segment === 'announcements') title = t('nav.announcements')
      else if (segment === 'users') title = t('nav.users')
      else if (segment === 'rooms') title = t('nav.rooms')
      else if (segment === 'meter-readings') title = t('nav.meterReadings')
      else if (segment === 'payroll') title = t('nav.payroll')
      else if (segment === 'settings') title = t('nav.settings')
      else if (segment === 'attendance') title = t('nav.attendance')
      else if (segment === 'tasks') title = t('nav.tasks')
      else if (segment === 'upload-proof') title = t('nav.uploadProof')
      else if (segment === 'work-logs') title = t('nav.workLogs')

      items.push({
        title,
        href: index === pathSegments.length - 1 ? undefined : currentPath
      })
    })

    return items
  }

  return (
    <AntBreadcrumb
      items={getBreadcrumbItems()}
      className="mb-4"
    />
  )
}

export default Breadcrumb

