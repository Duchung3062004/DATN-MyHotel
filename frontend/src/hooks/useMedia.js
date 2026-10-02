import { useMutation } from "@tanstack/react-query"
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "../constants"

// Import file type icons
import iconFile from '@/assets/icons/media/file.svg';
import iconImage from '@/assets/icons/media/image.svg';
import iconPdf from '@/assets/icons/media/pdf.svg';
import iconDoc from '@/assets/icons/media/doc.svg';
import iconXls from '@/assets/icons/media/xls.svg';
import iconPpt from '@/assets/icons/media/ppt.svg';
import iconZip from '@/assets/icons/media/zip.svg';
import iconTxt from '@/assets/icons/media/txt.svg';
import iconAudio from '@/assets/icons/media/audio.svg';
import iconVideo from '@/assets/icons/media/video.svg';


export const useUploadImage = () => {
    return useMutation({
        mutationFn: async (file) => {
            const cloudName = CLOUDINARY_CLOUD_NAME;
            const uploadPreset = CLOUDINARY_UPLOAD_PRESET;

            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', uploadPreset);
            formData.append('folder', "my_hotel");

            try {
                const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
                    method: 'POST',
                    body: formData
                });
                const data = await response.json();
                if (data.secure_url) {
                    return {
                        url: data.secure_url,
                        public_id: data.public_id,
                        mime: data.resource_type + "/" + data.format,
                        size: data.bytes
                    };
                } else {
                    throw new Error(data.error?.message || "Upload failed");
                }
            } catch (error) {
                console.error("Error uploading file to Cloudinary:", error);
                throw new Error(error.message || "Upload failed");
            }
        }
    })
}


export const getIconByFile = ({ name = '', type = '' }) => {

    // Helper function to get file icon
    const getExt = (name = '') => {
        const parts = name.split('.');
        return parts.length > 1 ? parts.pop().toLowerCase() : '';
    };

    const isImageMime = (mime = '') => [
        'image/jpg',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/bmp',
        'image/svg'
    ].some((imageMime) => mime.includes(imageMime));
    const isVideoMime = (mime = '') => mime.startsWith('video/');
    const isAudioMime = (mime = '') => mime.startsWith('audio/');


    const ext = getExt(name);

    // Ưu tiên theo mime
    if (isImageMime(type)) return iconImage;
    if (isVideoMime(type)) return iconVideo;
    if (isAudioMime(type)) return iconAudio;

    // Theo extension
    if (ext === 'pdf') return iconPdf;
    if (['doc', 'docx'].includes(ext)) return iconDoc;
    if (['xls', 'xlsx', 'csv'].includes(ext)) return iconXls;
    if (['ppt', 'pptx'].includes(ext)) return iconPpt;
    if (['zip', 'rar', '7z'].includes(ext)) return iconZip;
    if (['txt', 'log', 'md'].includes(ext)) return iconTxt;

    // Image theo ext (trong trường hợp type rỗng)
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) return iconImage;

    return iconFile;
};