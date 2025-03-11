import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

// export const config = {
//   matcher: [
//     // Skip Next.js internals and all static files, unless found in search params
//     '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//     // Always run for API routes
//     '/(api|trpc)(.*)',
//   ],
// };

export const config = {
  // This matcher runs the middleware on every route except for Next.js static assets and api routes
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};

// // Make sure users are authenticated before accessing the API
// export const apiConfig = {
//   matcher: '/api/(.*)',
// };
