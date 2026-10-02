import { useEffect } from 'react'

const PageMeta = ({ title, description }) => {
    useEffect(() => {
        // Update document title
        if (title) {
            document.title = `${title} | My Hotel`
        }

        // Update meta description
        if (description) {
            const metaDescription = document.querySelector('meta[name="description"]')
            if (metaDescription) {
                metaDescription.setAttribute('content', description)
            } else {
                const meta = document.createElement('meta')
                meta.name = 'description'
                meta.content = description
                document.head.appendChild(meta)
            }
        }

        // Cleanup function
        return () => {
            if (title) {
                document.title = 'My Hotel'
            }
        }
    }, [title, description])

    return null
}

export default PageMeta
