# Skyee for Flutter

1125 icons, a 230-colour palette and 50 themes from the Skyee open-source ecosystem. © V K INDUSTRIES (MIT).

## Install
Copy this folder into your app (for example `packages/skyee`) and add to **pubspec.yaml**:

```yaml
dependencies:
  skyee:
    path: packages/skyee
```

Run `flutter pub get`.

## Use
```dart
import 'package:skyee/skyee.dart';

MaterialApp(theme: SkyeeTheme.of('navy'), home: ...);

SkyeeIcon(SkyeeIcons.home, size: 28);
SkyeeIcon(SkyeeIcons.heart, color: SkyeeColors.red[500]);
SkyeeIcon(SkyeeIcons.byName['chevron-right']!);   // by web name
```

Dark themes: `SkyeeTheme.of('midnight')`. All names: `SkyeeTheme.names`.

## Update
Icons are generated from the web project: `npm run flutter` rewrites this folder.

> Generated without a Flutter SDK on the build machine. Run `flutter analyze` once after copying; report any issue to the project.
