# Authentication Setup

## Basic Authentication

The application now includes basic HTTP authentication with the following credentials:
- **Username**: `cool-casino`
- **Password**: `cool-casino`

## How it works

1. **Middleware**: The `middleware.ts` file handles authentication for all routes
2. **Environment Control**: 
   - Authentication is automatically enabled in production (`NODE_ENV=production`)
   - For development, set `ENABLE_AUTH=true` in your environment variables
3. **Protected Routes**: All routes are protected except:
   - API routes (`/api/*`)
   - Static files (`/_next/static/*`)
   - Images (`/_next/image/*`)
   - Favicon (`/favicon.ico`)
   - Robots.txt (`/robots.txt`)

## Robot Protection

1. **robots.txt**: Located at `/public/robots.txt`, prevents all search engine crawling
2. **Meta Tags**: Added to the layout with comprehensive robot directives
3. **No Index**: Search engines are instructed not to index any content

## Testing

To test the authentication:
1. Start the development server: `npm run dev`
2. Set `ENABLE_AUTH=true` in your environment
3. Visit any page - you should see a browser authentication dialog
4. Enter username: `cool-casino`, password: `cool-casino`

## Production Deployment

In production, authentication is automatically enabled. No additional configuration needed.
