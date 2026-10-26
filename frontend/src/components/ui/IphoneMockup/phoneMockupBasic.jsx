import React from 'react';
import { PhoneCarousel } from './phoneCarousel';

export const exampleImages = [
  {
    src: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=800&auto=format&fit=crop&q=80',
    alt: 'Mobile Finance & Analytics App',
  },
  {
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    alt: 'Performance Metrics Dashboard',
  },
  {
    src: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800&auto=format&fit=crop&q=80',
    alt: 'Digital Product Management App',
  },
  {
    src: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80',
    alt: 'Cloud Workspace & Communication',
  },
];

/**
 * Basic ready-to-use iPhone Mockup with interactive carousel.
 */
export function PhoneMockupBasic({ images = exampleImages, ...props }) {
  return <PhoneCarousel images={images} {...props} />;
}

export default PhoneMockupBasic;
