import apiClient from '@utils/http'

export async function askAssistant(message, history, signal) {
    const response = await apiClient.post('/assistant/chat', { message, history }, {
        timeout: 95000,
        signal,
    })
    return response.data.data
}
