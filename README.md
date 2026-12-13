# BYU-I-Spy

BYU-I-Spy is a scavenger-hunt-style mobile application that helps students learn their way around BYU-Idaho through a fun location-based game.

The app is designed for students at BYU-Idaho. Players find locations around campus, take pictures near those locations, and earn points for successful finds.

## Features

- Account creation, sign in, persistent sessions, and sign out
- Daily Finds that award points based on how quickly the location is found
- Finding Journeys that let players complete multiple finds in one session
- A weekly leaderboard showing the players with the most Daily Find points
- A Logbook containing student services and findable campus locations
- A profile page showing weekly points, overall points, and account controls
- Camera and location permissions for verifying finds
- Signed landmark photos provided through Supabase Storage

## How to play

1. Create an account or sign in.
2. Start the Daily Find or create a Finding Journey.
3. Travel to the displayed campus location.
4. Take a picture when you are near the location.
5. Allow the app to verify your location.
6. Earn points when the location is close enough.

Daily Finds are limited challenges that can be completed once per day. Each Daily Find allows 1 hour and 30 minutes, and points are influenced by how quickly the location is found. Finding Journeys can be started whenever the player chooses and contain the number of locations selected by the player. A Finding Journey allows 30 minutes per location.

## Technology

- React Native with Expo
- TypeScript
- Supabase Authentication
- Supabase Postgres database
- Supabase Storage for landmark photos
- Supabase Edge Functions for server-side challenge, leaderboard, landmark, and points logic
- Expo local storage for persisted sessions and Finding Journey progress

## Project structure

```text
Frontend/
├── src/screens/       # Mobile screens and presentation logic
├── src/components/    # Reusable UI components
├── src/services/      # Business logic and use cases
├── src/domain/        # Domain models and interfaces
├── src/data/          # Supabase, camera, location, and local-storage adapters
└── __tests__/         # Frontend unit and component tests

Backend/supabase/
├── functions/         # Supabase Edge Functions and shared business rules
├── migrations/        # Database migrations
└── tests/             # Supabase database and policy tests
```

## Setup

### Prerequisites

- Node.js and npm
- An Android or iOS development environment, or the Expo Go app
- Access to the project’s Supabase project

### Install frontend dependencies

From the repository root:

```powershell
cd Frontend
npm.cmd install
```

### Configure Supabase

Create `Frontend/.env` using `Frontend/.env.example` as a template. Set these values to the public URL and publishable key for the project’s Supabase project:

```env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Do not commit `Frontend/.env` or any private keys. The publishable key is intended for the mobile client; server secrets must remain in Supabase configuration or environment variables.

## Running the app

From the `Frontend` directory:

```powershell
npm.cmd start
```

To launch directly on a platform:

```powershell
npm.cmd run android
npm.cmd run ios
```

The app is intended for Android and iOS. Camera and location permissions must be granted on the device for location-based finds.

If Metro reports stale or missing modules after changing dependencies, restart with:

```powershell
npx.cmd expo start -c
```

## Testing and verification

From the `Frontend` directory:

```powershell
# Run the complete frontend test suite
npm.cmd test -- --runInBand

# Run one test file
npm.cmd test -- __tests__/LogbookScreen-test.tsx --runInBand

# Type-check the frontend
npx.cmd tsc --noEmit
```

The project does not currently define a separate lint or format command in `package.json`.

Supabase function tests are located under `Backend/supabase/functions`, and database tests are located under `Backend/supabase/tests`. Run them with the project’s installed Supabase/Deno tooling when available.

## Reflections Section
What we learned:
- Communication is key.
- Good planning is vital to success.
- You will run into problems later down the line if everyone does not understand the why and how of the project.
- I can work with others and agents to create software that works and doesn't create merge conflicts.

What can be improved:
- Showing up on time is vital.
- Make sure that everyone has an as close to perfect understanding of the goal at the start.
- Test more edge cases next time. Knowledge of edge cases is less time going back to fix things.
- Create better design documents that can be referred back to by everyone.

Future Plans:
- Make the finds auto delete.
- Profile pictures.
- More campus locations.
- Integration with class? Maybe but probably not gonna happen.
