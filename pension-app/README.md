# UK Pension Calculator

An Expo (React Native) app that projects a UK defined contribution pension pot and
the retirement income it could pay, in today's money, alongside the State Pension.

## Run it

```bash
npm install
npm start          # scan the QR code with Expo Go on an Android phone
npm test           # calculator unit tests
npm run typecheck
```

## Where things live

- `src/calc/ukRules.ts`: tax-year figures (State Pension, allowances, tax bands). Review every April.
- `src/calc/projection.ts`: the projection and drawdown maths.
- `src/calc/tax.ts`: income tax (England, Wales and Northern Ireland bands).
- `App.tsx`, `src/ui/`: the screen.

## Build for Android

Builds run in Expo's cloud (EAS), so no Android Studio is needed. You need a free Expo account.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview      # installable .apk for testing
npx eas-cli@latest build --platform android --profile production   # .aab for Google Play
npx eas-cli@latest submit --platform android                       # upload to Play Console
```

Publishing needs a Google Play developer account (US$25 one-off). The Android package
name in `app.json` (`com.vibecoderopenclaw.ukpension`) is permanent once the app is
published, so change it before the first upload if you want a different one.
