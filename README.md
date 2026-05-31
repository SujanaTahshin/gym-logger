# Gym Logger

A minimal, mobile-first Progressive Web App for tracking your gym workouts, built with Next.js and Firebase.

## Features

- **Mobile-First Design**: Optimized for quick interactions on your phone at the gym with large touch targets and tactile feedback.
- **Fast Logging**: Auto-suggests movements and prefills your last logged weight/reps so you can log a set in seconds.
- **Optimistic UI**: Updates the interface instantly while saving to Firestore in the background.
- **Routines & Templates**: Save your favorite workouts as templates and load them instantly.
- **Offline & PWA Support**: Install it directly to your home screen.

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React Compiler
- **Styling**: Tailwind CSS v4 (CSS-first variables, Dark/Light modes)
- **Database & Auth**: Firebase Firestore and Firebase Authentication (Google Sign-in)
- **Icons**: Lucide React

## Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up Firebase:
   - Create a Firebase project
   - Enable Google Authentication
   - Enable Firestore Database
   - Create a `.env.local` file in the root directory with your Firebase config:
     ```env
     NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
     NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
     NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
     NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
     NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
     NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
     ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## License
MIT
