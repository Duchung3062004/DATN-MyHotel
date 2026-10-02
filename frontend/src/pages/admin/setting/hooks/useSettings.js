import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Mock settings data
const mockSettings = {
    general: {
        siteName: 'My Hotel',
        siteDescription: 'Hệ thống quản lý chung cư hiện đại',
        timezone: 'Asia/Ho_Chi_Minh',
        language: 'vi',
        currency: 'VND',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h',
        theme: 'light',
        primaryColor: '#1890ff'
    },
    security: {
        passwordMinLength: 8,
        passwordRequireUppercase: true,
        passwordRequireLowercase: true,
        passwordRequireNumbers: true,
        sessionTimeout: 30,
        maxLoginAttempts: 5,
        twoFactorAuth: false,
        sslRequired: true
    },
    notifications: {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        emailFrom: 'noreply@myhotel.com',
        notificationTypes: {
            newUser: true,
            newTicket: true,
            newBill: true,
            paymentReceived: true
        }
    },
    integrations: {
        paymentGateway: 'vnpay',
        emailService: 'smtp',
        storageProvider: 'local',
        backupEnabled: true,
        backupFrequency: 'daily'
    },
    maintenance: {
        maintenanceMode: false,
        maintenanceMessage: 'Hệ thống đang bảo trì. Vui lòng quay lại sau.',
        logLevel: 'info',
        cacheEnabled: true,
        monitoringEnabled: true
    }
}

// Hook to fetch settings data
export const useSettings = () => {
    return useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            return mockSettings
        }
    })
}

// Hook for settings actions
export const useSettingsActions = () => {
    const queryClient = useQueryClient()

    // Save settings mutation
    const saveSettingsMutation = useMutation({
        mutationFn: async (settings) => {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000))
            console.log('Save settings:', settings)
            return { success: true }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings'] })
        }
    })

    // Test email mutation
    const testEmailMutation = useMutation({
        mutationFn: async () => {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            return { success: true }
        }
    })

    // Backup now mutation
    const backupNowMutation = useMutation({
        mutationFn: async () => {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000))
            return { success: true }
        }
    })

    const saveSettings = async (settings) => {
        try {
            const result = await saveSettingsMutation.mutateAsync(settings)
            return { success: true, data: result }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    const testEmail = async () => {
        try {
            const result = await testEmailMutation.mutateAsync()
            return { success: true, data: result }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    const backupNow = async () => {
        try {
            const result = await backupNowMutation.mutateAsync()
            return { success: true, data: result }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    return {
        saveSettings,
        testEmail,
        backupNow,
        saveSettingsMutation,
        testEmailMutation,
        backupNowMutation
    }
}
