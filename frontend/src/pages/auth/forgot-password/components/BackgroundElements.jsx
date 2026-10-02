// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

const floatingVariants = {
    animate: {
        y: [0, -20, 0],
        transition: {
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut'
        }
    }
}

export default function BackgroundElements() {
    return (
        <div className="absolute inset-0 overflow-hidden">
            <motion.div
                className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-400/20 to-red-600/20 dark:from-orange-500/10 dark:to-red-500/10 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
            />
            <motion.div
                className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-red-400/20 to-pink-600/20 dark:from-red-500/10 dark:to-pink-500/10 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: 2 }}
            />
            <motion.div
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-orange-400/10 to-red-600/10 dark:from-orange-500/5 dark:to-red-500/5 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: 4 }}
            />
        </div>
    )
}
