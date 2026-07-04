import React, { useEffect } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import FeaturesSection from './components/FeaturesSection'
import DashboardPreview from './components/DashboardPreview'
import EmergencySection from './components/EmergencySection'
import Footer from './components/Footer'
import './landing.css'

export default function LandingPage() {
  useEffect(() => {
    document.title = 'FRS — Smart Flood Response System'
  }, [])

  return (
    <div className="landing-root">
      {/* Floating particles background */}
      <div className="particles-container" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className={`particle particle-${(i % 5) + 1}`} style={{ '--delay': `${(i * 0.7) % 8}s`, '--left': `${(i * 17 + 5) % 95}%` }} />
        ))}
      </div>

      {/* Grid overlay */}
      <div className="grid-overlay" aria-hidden="true" />

      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <DashboardPreview />
        <EmergencySection />
      </main>
      <Footer />
    </div>
  )
}
