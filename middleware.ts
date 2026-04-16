import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  // Check if authentication is required
  const isAuthRequired = process.env.NODE_ENV === 'production' || process.env.ENABLE_AUTH === 'true'
  
  if (!isAuthRequired) {
    return NextResponse.next()
  }

  // Get the authorization header
  const authorization = request.headers.get('authorization')
  
  if (!authorization) {
    return new NextResponse('Authentication required', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Secure Area"',
      },
    })
  }

  // Parse the authorization header
  const [scheme, credentials] = authorization.split(' ')
  
  if (scheme !== 'Basic') {
    return new NextResponse('Invalid authentication scheme', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Secure Area"',
      },
    })
  }

  // Decode the credentials
  const [username, password] = Buffer.from(credentials, 'base64').toString().split(':')
  
  // Check credentials
  if (username === 'cool-casino' && password === 'Cool Casino123987!') {
    return NextResponse.next()
  }

  return new NextResponse('Invalid credentials', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - monitoring (Sentry tunnel route)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - robots.txt (robots file)
     */
    "/((?!api|monitoring|_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};
