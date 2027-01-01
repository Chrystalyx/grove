import React from 'react'
import {
  HeroContent,
  ClientBrandContent,
  TestimonialsContent,
  ContentLegal,
  FaqContent,
} from '@/components/admin/websitecontent'

/**
 * Main Page wrapper for Website Content submenus.
 * Delegates rendering to the dedicated component based on contentKey.
 */
export default function WebsiteContentPage({ contentKey = 'content-hero' }) {
  switch (contentKey) {
    case 'content-client-brand':
      return <ClientBrandContent />

    case 'content-testimonials':
      return <TestimonialsContent />

    case 'content-faq':
      return <FaqContent />

    case 'content-legal':
      return <ContentLegal />

    case 'content-hero':
    default:
      return <HeroContent />
  }
}
