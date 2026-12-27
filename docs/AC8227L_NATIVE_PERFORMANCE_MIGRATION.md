# Nexor Launcher — AC8227L native performance migration

## Target hardware supplied for this project

- Platform: AC8227L
- Android: 13 (API 33)
- RAM: 2 GB
- Storage: 32 GB
- Display: 1280 × 720, landscape
- Model: WJ_01
- MCU: CVD1810-WJ_23.11.27_339
- Kernel: 3.18.79+
- CAN information: unavailable / blank

These values are the target profile, not proof of a particular CPU ABI or vendor service API. The native profile module reads the installed device's actual ABI, memory class, RAM, hardware string and display metrics at runtime.

## Compatibility rules

1. Keep both `armeabi-v7a` and `arm64-v8a` build targets until the actual ABI is read from the unit.
2. Keep Android 13 / API 33 compatibility. Do not copy GDM's targetSdk 19: that is a deliberate legacy setting for NWD factory head units and changes Android permission behavior.
3. Do not call NWD broadcasts, content providers, system properties, MCU services or CAN APIs on this WJ_01 device unless the exact interface is independently detected and verified.
4. The blank CAN field means the app must treat CAN as unavailable. Core launcher functions must never depend on CAN.
5. Avoid hidden Android APIs and vendor-specific services. Use public Android APIs available on API 33 and graceful fallbacks.
6. Preserve the existing Expo/React Native implementation as a fallback while native screens are introduced incrementally.

## Why GDM feels faster

The GDM K4811 launcher uses a Java Activity, classic Android Views and XML layouts. Its home screen updates individual TextViews, ImageViews and other Views directly. Its source also uses a Handler for the clock, a dedicated executor for cover-art loading, and a grid layout that only repositions views when the selected layout changes.

Nexor currently renders the home layouts through React Native/Expo. A native migration should reduce JS-to-native rendering work on the always-visible home screen, not merely change animation durations or remove features.

## Migration sequence

### Phase 1 — hardware profile (this change)

Expose a small native diagnostic API for actual ABI, RAM/memory class, low-RAM status and display metrics. This is used to select safe resource budgets and to verify that release APKs target the device ABI.

### Phase 2 — native home surface

Introduce a native Android home surface behind the current HOME route. Keep the existing React Native home as a fallback. The native surface must receive a small, explicit state model (clock/date, theme colors, wallpaper, vehicle identity, shortcut slots, installed-app icons and player snapshot) and emit actions back to the existing app.

### Phase 3 — migrate one layout at a time

Implement the five existing layouts using native Views, starting with the most-used layout. Keep dimensions responsive to the real 1280 × 720 display metrics and touch targets. Preserve shortcut replacement, app drawer, music controls, mute/volume, theme switching and vehicle identity.

### Phase 4 — native image and state pipeline

Decode and resize wallpaper/album art off the UI thread; update only the changed view; avoid rebuilding the entire home for a clock tick, volume change or wallpaper change. Bound in-memory image caches for the 2 GB device.

### Phase 5 — verification on the actual unit

Compare the same release build on the WJ_01 unit: cold start, return from another app, opening the app drawer, changing wallpaper/layout/theme, memory use and frame pacing. Keep the React Native fallback until every core action passes on-device tests.

## Acceptance criteria

- No dependency on NWD-specific packages, broadcasts or MCU services.
- Works at 1280 × 720 landscape on Android 13.
- Builds for the ABI actually reported by the unit (retain both ARM ABIs until verified).
- No feature regression in music, video, equalizer, apps, personalization or shortcuts.
- Native HOME remains responsive with 2 GB RAM; image memory use is bounded.
- Performance claims are based on measurements on the WJ_01 hardware, not only emulator or CI results.


## Implemented first native HOME slice

- The Classic layout now renders its clock and date in a single Android custom View using Canvas and cached Paint/Typeface instances.
- Time/date and theme colors are passed as view props; the view redraws only when a displayed value changes.
- The React Native Text implementation remains as a fallback for web, Expo Go, and builds without the local native module.
- The first slice intentionally leaves the player, shortcut grid, volume controls, and all panels on their existing implementation. They will move only after each native surface preserves the current callbacks and state behavior.
- CI now generates the Android project and compiles Kotlin, in addition to the existing JS/typecheck/lint/tests. This catches native source and autolinking failures, but does not replace installation and performance testing on the WJ_01.
