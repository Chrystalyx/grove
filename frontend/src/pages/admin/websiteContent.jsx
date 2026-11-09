import React from 'react'
import {
  HeroContent,
  ClientBrandContent,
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

    case 'content-faq':
      return <FaqContent />

    case 'content-legal':
      return <ContentLegal />

    case 'content-hero':
    default:
      return <HeroContent />
  }
}
