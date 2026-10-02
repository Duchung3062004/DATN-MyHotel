import { useTranslation } from 'react-i18next'
import { Result, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../utils/constants'

const ServerError = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Result
        status="500"
        title="500"
        subTitle={t('pages.serverError')}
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

export default ServerError