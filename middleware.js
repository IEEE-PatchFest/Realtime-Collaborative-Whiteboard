import { NextResponse } from 'next/server';

export function middleware(request) {
  // Start socket server when the app loads
  if (request.nextUrl.pathname.startsWith('/')) {
    // Trigger socket server initialization
    fetch(`${request.nextUrl.origin}/api/socket`).catch(() => {
      // Ignore errors, socket might already be running
    });
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}