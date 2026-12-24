import { Outlet } from 'react-router-dom'
import { Card } from 'antd'

const AuthLayout = () => {

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
      {/* <div className="w-full"> */}
      {/* <div className="text-center mb-8">
          <img
            src="/logo_none_text.png"
            alt="Logo"
            className="h-16 w-16 mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            {t('app.name')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {t('app.tagline')}
          </p>
        </div> */}

      {/* <Card className="shadow-lg"> */}
      <Outlet />
      {/* </Card> */}
      {/* </div> */}
    </div>
  )
}

export default AuthLayout

