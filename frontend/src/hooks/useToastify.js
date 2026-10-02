import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"

export const useToastify = () => {
    const { t } = useTranslation()

    return (code) => {
        switch (code) {
            case 'ROOM_TAKEN':
                return toast.error(t('toast.roomNumberTaken'))
            case 'ERROR':
                return toast.error(t('toast.createError'))
            case 'WARNING':
                return toast.warning(t('toast.createWarning'))
            case 'INFO':
                return toast.info(t('toast.createInfo'))
            case 'CREATE_ROOM_SUCCESS':
                return toast.success(t('toast.createRoomSuccess'))
            case 'UPDATE_ROOM_SUCCESS':
                return toast.success(t('toast.updateRoomSuccess'))
            case 'DELETE_ROOM_SUCCESS':
                return toast.success(t('toast.deleteRoomSuccess'))
            case 'CREATE_ROOM_ERROR':
                return toast.error(t('toast.createRoomError'))
            case 'UPDATE_ROOM_ERROR':
                return toast.error(t('toast.updateRoomError'))
            case 'DELETE_ROOM_ERROR':
                return toast.error(t('toast.deleteRoomError'))
            default:
                return toast.error(t('toast.createError'))
        }
    }
}