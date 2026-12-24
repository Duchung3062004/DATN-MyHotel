import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

export async function askAssistant(message, history, signal) {
    const response = await apiClient.post(API_BASE_URL + '/assistant/chat', { message, history }, {
        timeout: 95000,
        signal,
    })
    return response.data.data
}
