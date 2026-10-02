import { useTranslation } from 'react-i18next'
import { Result, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants'

const NotFound = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Result
        status="404"
        title="404"
        subTitle={t('pages.notFound')}
        extra={
          <Button
            type="primary"
            onClick={() => navigate(ROUTES.HOME)}
          >
            Về trang chủ
          </Button>
        }
      />
    </div>
  )
}

export default NotFound