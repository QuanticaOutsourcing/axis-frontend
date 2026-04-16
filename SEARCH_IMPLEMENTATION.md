# Search Implementation

This document describes the search implementation using shadcn's command component that searches the backend.

## Overview

The search feature allows users to quickly find games by typing their name or searching by provider. The implementation includes:

1. **Backend Search Endpoint** - A new API endpoint that searches games
2. **Next.js Server Action** - A server action that calls the backend search endpoint
3. **Command Component** - A beautiful search UI using shadcn's command component

## Backend Changes

### New Search Endpoint

**File**: `/cool-casino-backend/server.js`

Added a new GET endpoint at `/api/games/search`:

```javascript
app.get('/api/games/search', async (req, res) => {
  // Searches games by title or provider name
  // Query params: q (search query), limit (default: 20)
})
```

**Features**:
- Searches games by title or provider name (case-insensitive)
- Returns results ordered by relevance (exact matches first)
- Supports pagination with limit parameter
- Returns game details including image, provider, tags (exclusive, new)

**Example Request**:
```
GET /api/games/search?q=mega&limit=10
```

**Example Response**:
```json
{
  "query": "mega",
  "results": [
    {
      "id": "game-id",
      "title": "Mega Ways Fortune",
      "image_url": "https://...",
      "exclusive": false,
      "new_game": true,
      "slug": "mega-ways-fortune",
      "provider": "Pragmatic Play",
      "game_type": "slots"
    }
  ],
  "total_results": 15
}
```

## Frontend Changes

### 1. Search Server Action

**File**: `/app/actions/games.ts`

Added a new `searchGames` server action:

```typescript
export async function searchGames(query: string, limit: number = 20): Promise<Game[]>
```

This action:
- Calls the backend search endpoint
- Converts backend game format to frontend Game format
- Handles errors gracefully
- Returns empty array if query is empty

### 2. Game Search Command Component

**File**: `/components/game-search-command.tsx`

A new React component that provides a beautiful search experience:

**Features**:
- ⌘K (Cmd+K) or Ctrl+K keyboard shortcut to open
- Debounced search (300ms delay)
- Loading states
- Search results with game images, titles, providers
- Badges for exclusive/new games
- Click to navigate to game page
- Responsive design:
  - **Desktop**: Full search bar with placeholder text and keyboard shortcut
  - **Mobile**: Clean search icon button to save space

**Usage**:
```tsx
import { GameSearchCommand } from "@/components/game-search-command"

export function MyComponent() {
  return <GameSearchCommand />
}
```

### 3. Updated Header

**File**: `/components/header.tsx`

Replaced the old `SearchBar` component with the new `GameSearchCommand` component.

**Changes**:
- Removed old SearchBar import and usage
- Added GameSearchCommand
- Removed unused state for search expansion
- Cleaner header layout

## User Experience

### How to Use

1. **Click the search button** in the header
2. **Or press ⌘K** (Mac) or **Ctrl+K** (Windows/Linux) anywhere on the site
3. **Start typing** to search for games
4. **Click on a result** or press Enter to navigate to the game

### Search Features

- **Real-time search**: Results appear as you type (debounced)
- **Search by game name**: Find games by their title
- **Search by provider**: Find games by provider name (e.g., "Pragmatic Play")
- **Visual results**: See game thumbnails, titles, and providers
- **Game badges**: See which games are exclusive or new
- **Keyboard navigation**: Use arrow keys to navigate results

## Technical Details

### Database Index

The backend uses SQLite's LIKE operator for fuzzy text matching. For better performance, indexes were already created on:
- `games.title`
- `games.slug`
- `games.provider_id`

### Caching

- Search results are not cached (`cache: 'no-store'`) to ensure fresh results
- Category and game listings use revalidation caching (5-10 minutes)

### Performance

- Debounced search prevents excessive API calls
- Default limit of 20 results keeps responses fast
- Loading states provide instant feedback
- Results are ordered by relevance (exact matches first)

## Future Enhancements

Possible improvements for the future:

1. **Search History**: Store and show recent searches
2. **Search Suggestions**: Show popular searches
3. **Autocomplete**: Show suggested completions
4. **Category Filter**: Filter results by game type
5. **Provider Filter**: Filter results by provider
6. **Advanced Search**: Search by tags (exclusive, new, etc.)
7. **Full-text Search**: Use SQLite FTS5 for better search
8. **Search Analytics**: Track popular searches

## Testing

To test the search functionality:

1. Start the backend:
   ```bash
   cd /path/to/cool-casino-backend
   npm start
   ```

2. Start the frontend:
   ```bash
   cd /path/to/cool-casino-frontend-es
   npm run dev
   ```

3. Open the app and:
   - Press ⌘K to open search
   - Type a game name (e.g., "mega", "fortune", "poker")
   - Click on a result to navigate to the game

## Dependencies

- `cmdk`: Already installed (v1.0.4)
- shadcn/ui command components
- Next.js server actions
- SQLite database with indexed search

