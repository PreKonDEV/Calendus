import { clerkClient } from '@clerk/nextjs';

export const clerkConfig = {
  publicRoutes: ['/', '/landing', '/api/webhook/clerk'],
  ignoredRoutes: ['/api/webhook/clerk'],
};
