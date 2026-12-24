import { motion as Motion } from 'framer-motion'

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
            <Motion.div
                className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-400/20 to-blue-600/20 dark:from-green-500/10 dark:to-blue-500/10 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
            />
            <Motion.div
                className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-600/20 dark:from-purple-500/10 dark:to-pink-500/10 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: 2 }}
            />
            <Motion.div
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-indigo-400/10 to-green-600/10 dark:from-indigo-500/5 dark:to-green-500/5 rounded-full blur-3xl"
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: 4 }}
            />
        </div>
    )
}
