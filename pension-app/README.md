# UK Pension Calculator

An Expo (React Native) app that answers "when can you stop working?": add pensions and
savings, pick a retirement living standard, and see the earliest age the money holds up,
for one person or a couple. Everything is in today's money.

Six tabs: Plan, Growth, Lifestyle, Money, Later life and Analysis.

## Run it

```bash
npm install
npm start          # scan the QR code with Expo Go on an Android phone
npm test           # model unit tests
npm run typecheck
```

## Where things live

- `src/model/model.ts`: the figures (living standards, State Pension, tax bands, allowances)
  and the projection maths. Review the figures every April.
- `src/model/derive.ts`: the default plan, save/restore, and everything the screens show,
  worked out from the plan in one place.
- `src/tabs/`: one file per tab.
- `src/ui/`: shared controls and the chart.

The plan is stored on the device only (AsyncStorage). It can be shared or copied as text
from the Plan tab and loaded back in.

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
