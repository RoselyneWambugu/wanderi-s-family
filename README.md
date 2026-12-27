# Wanderi family

A phone app for the family: a yearly events calendar with reminders, photo albums with name tags and search, and a contact list. Built with Expo SDK 58.

## Try it in Expo Go

You need Node 24 or newer, git, and Expo Go on your phone. The phone and computer must be on the same Wi-Fi.

```bash
git clone https://github.com/RoselyneWambugu/wanderi-s-family
```

```bash
cd wanderi-s-family
```

```bash
npm install
```

```bash
npx expo start
```

Scan the QR code (Android: from Expo Go; iPhone: with the Camera app).

Without a database, everything is saved **on that one phone** and the app says so.

## Sharing between phones (Supabase)

1. Create a Supabase project.
2. Run `supabase/migrations/0001_family.sql` in its SQL editor.
3. Copy `.env.example` to `.env`, fill in the project URL and publishable key, and restart Expo.

`.env` is not committed, so the address stays out of this public repository. Never use the `service_role` key here.

## Who can see the data

There is **no sign-in**, by choice. Anyone who has the app (or the project URL and key inside it) can see all contacts, photos and events, add to them, edit events and contacts, and remove name tags. They cannot delete events, albums, photos or contacts. To delete something, use the Supabase dashboard. Share the app only with family.

## Things that differ between phones

- **Downloads:** iPhone saves to Photos. Android asks you to choose a folder.
- **Reminders** are set by each phone, at 8 am: a week before, the day before and on the day. A phone learns about new events when the app is opened, so someone who never opens it will not be reminded.
- **Photos** are shrunk to 2048 px on the longest side to fit the free storage.

## Giving it to the family

Expo Go is for trying the app while your computer runs it. For everyday use, build an installable app with EAS: an APK for Android, and TestFlight for iPhone (needs a paid Apple developer account). Put the two `EXPO_PUBLIC_` values in the EAS environment variables first.

## Checks

```bash
npm test
```

```bash
npm run typecheck
```
