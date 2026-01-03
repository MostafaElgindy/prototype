import { HeroSection } from '@/components/portfolio/hero'
import { AboutSection } from '@/components/portfolio/about'
import { SkillsSection } from '@/components/portfolio/skills'
import { ProjectsSection } from '@/components/portfolio/projects'
import { ExperienceSection } from '@/components/portfolio/experience'
import { EducationSection } from '@/components/portfolio/education'
import { ServicesSection } from '@/components/portfolio/services'
import { TestimonialsSection } from '@/components/portfolio/testimonials'
import { ContactSection } from '@/components/portfolio/contact'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <EducationSection />
      <ServicesSection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  )
}