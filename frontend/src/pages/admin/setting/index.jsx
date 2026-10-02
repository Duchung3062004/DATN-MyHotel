import React, { useState } from 'react'
import { Form, Card, Tabs, message } from 'antd'
import PageHeader from '../../../components/admin/PageHeader'
import { useSelector } from 'react-redux'
import { selectActiveCondoId } from '../../../store/slices/condoSlice'
import {
  SettingGeneralTab,
  SettingSecurityTab,
  SettingNotificationsTab,
  SettingIntegrationsTab,
  SettingMaintenanceTab,
  SettingActionButtons
} from './components'
import { useSettings, useSettingsActions } from './hooks/useSettings'

const { TabPane } = Tabs

const AdminSettings = () => {
  const activeCondoId = useSelector(selectActiveCondoId)

  // State management
  const [activeTab, setActiveTab] = useState('general')
  const [form] = Form.useForm()

  // Fetch settings data
  const { data: settings = {}, isLoading } = useSettings(activeCondoId)
  const { saveSettings, testEmail, backupNow, saveSettingsMutation, testEmailMutation, backupNowMutation } = useSettingsActions(activeCondoId)

  // Event handlers
  const handleSave = async (values) => {
    try {
      const result = await saveSettings(values)
      if (result.success) {
        message.success('Lưu cài đặt thành công')
      } else {
        message.error('Có lỗi xảy ra khi lưu cài đặt')
      }
    } catch (error) {
      message.error('Có lỗi xảy ra khi lưu cài đặt')
    }
  }

  const handleReset = () => {
    form.resetFields()
    message.info('Đã khôi phục cài đặt mặc định')
  }

  const handleTestEmail = async () => {
    try {
      const result = await testEmail()
      if (result.success) {
        message.success('Gửi email test thành công')
      } else {
        message.error('Có lỗi xảy ra khi gửi email test')
      }
    } catch (error) {
      message.error('Có lỗi xảy ra khi gửi email test')
    }
  }

  const handleBackupNow = async () => {
    try {
      const result = await backupNow()
      if (result.success) {
        message.success('Sao lưu dữ liệu thành công')
      } else {
        message.error('Có lỗi xảy ra khi sao lưu dữ liệu')
      }
    } catch (error) {
      message.error('Có lỗi xảy ra khi sao lưu dữ liệu')
    }
  }

  const handleSubmit = () => {
    form.submit()
  }

  return (
    <>
      <PageHeader
        title="Cài đặt hệ thống"
        description="Quản lý cài đặt và cấu hình hệ thống"
      />

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
          {/* General Settings */}
          <TabPane tab="Cài đặt chung" key="general">
            <SettingGeneralTab
              form={form}
              initialValues={settings.general}
              onFinish={handleSave}
            />
          </TabPane>

          {/* Security Settings */}
          <TabPane tab="Bảo mật" key="security">
            <SettingSecurityTab
              form={form}
              initialValues={settings.security}
              onFinish={handleSave}
            />
          </TabPane>

          {/* Notification Settings */}
          <TabPane tab="Thông báo" key="notifications">
            <SettingNotificationsTab
              form={form}
              initialValues={settings.notifications}
              onFinish={handleSave}
              onTestEmail={handleTestEmail}
            />
          </TabPane>

          {/* Integration Settings */}
          <TabPane tab="Tích hợp" key="integrations">
            <SettingIntegrationsTab
              form={form}
              initialValues={settings.integrations}
              onFinish={handleSave}
              onBackupNow={handleBackupNow}
            />
          </TabPane>

          {/* Maintenance Settings */}
          <TabPane tab="Bảo trì" key="maintenance">
            <SettingMaintenanceTab
              form={form}
              initialValues={settings.maintenance}
              onFinish={handleSave}
            />
          </TabPane>
        </Tabs>

        {/* Action Buttons */}
        <SettingActionButtons
          loading={saveSettingsMutation.isPending}
          onReset={handleReset}
          onSubmit={handleSubmit}
        />
      </Card>
    </>
  )
}

export default AdminSettings