import React from 'react'
import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import Hero from './components/Hero'
import FeaturedRooms from './components/FeaturedRooms'
import ServicesSection from './components/ServicesSection'
import AboutSection from './components/AboutSection'
import TestimonialsSection from './components/TestimonialsSection'
import PolicySection from './components/PolicySection'
import ContactSection from './components/ContactSection'
import CTASection from './components/CTASection'

const Home = () => {
    const { t } = useTranslation()

    return (
        <>
            <PageMeta
                title={t('home.meta.title')}
                description={t('home.meta.description')}
            />

            {/* Hero Section */}
            <section id="hero">
                <Hero />
            </section>

            {/* Featured Rooms */}
            <section id="room">
                <FeaturedRooms />
            </section>

            {/* Services */}
            <section id="services">
                <ServicesSection />
            </section>

            {/* About */}
            <section id="about">
                <AboutSection />
            </section>

            {/* Testimonials */}
            <section id="testimonials">
                <TestimonialsSection />
            </section>

            {/* Policy */}
            <section id="policy">
                <PolicySection />
            </section>

            {/* Contact */}
            <section id="contact">
                <ContactSection />
            </section>

            {/* CTA */}
            <CTASection />
        </>
    )
}

export default Home
