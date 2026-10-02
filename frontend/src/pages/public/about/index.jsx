import React from 'react'
import HeroSection from './components/HeroSection'
import StatsSection from './components/StatsSection'
import StorySection from './components/StorySection'
import MissionSection from './components/MissionSection'
import TimelineSection from './components/TimelineSection'
import ValuesSection from './components/ValuesSection'
import TeamSection from './components/TeamSection'
import GallerySection from './components/GallerySection'
import CTASection from './components/CTASection'

const AboutPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <HeroSection />
            <StatsSection />
            <StorySection />
            <MissionSection />
            <TimelineSection />
            <ValuesSection />
            <TeamSection />
            <GallerySection />
            <CTASection />
        </div>
    )
}

export default AboutPage
