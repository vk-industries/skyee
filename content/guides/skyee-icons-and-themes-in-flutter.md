title: Using Skyee icons, colours and themes in a Flutter app
description: How to add the Skyee Flutter package to an app, draw icons with the SkyeeIcon widget, use the colour palette, and apply any of the 50 themes to Material 3.

Skyee started as a web project, but its icons, colour palette and themes are data, so they can be used in other places too. The Skyee Flutter package turns that data into Dart code: a widget that draws any of the 1125 icons, a colour palette, and 50 ready-made `ThemeData` objects. This guide shows how to use it.

A note before you start: the package is generated automatically from the web project, and it has been built without a Flutter installation on the machine that generated it. Run `flutter analyze` once after adding it, and report anything unexpected on the project's issue tracker.

## Get the package

The package is in the project's `integrations/flutter/skyee` folder. Copy that folder into your app, for example into `packages/skyee`, and add it to `pubspec.yaml`:

```yaml
dependencies:
  flutter:
    sdk: flutter
  skyee:
    path: packages/skyee
```

Then run `flutter pub get`. The package depends on `flutter_svg`, which is installed automatically.

## Draw an icon

Import the package and use the `SkyeeIcon` widget with an icon constant:

```dart
import 'package:skyee/skyee.dart';

SkyeeIcon(SkyeeIcons.home, size: 28);
SkyeeIcon(SkyeeIcons.heart, color: SkyeeColors.red[500]);
```

Without a colour or size, the widget uses the surrounding `IconTheme`, so icons inside an `AppBar`, a `ListTile` or an `IconButton` pick up the right colour automatically. Icon names that contain hyphens become camel case in Dart, so `chevron-right` is `SkyeeIcons.chevronRight`. Names that clash with Dart keywords get a trailing underscore. You can also look an icon up by its web name:

```dart
SkyeeIcon(SkyeeIcons.byName['chevron-right']!);
```

## Use the colour palette

`SkyeeColors` contains the same 230 colours as the web palette, 23 hues with 10 shades each. Index with the shade number:

```dart
Container(color: SkyeeColors.teal[600]);
Text('Hello', style: TextStyle(color: SkyeeColors.slate[700]));
```

## Apply a theme

Every theme from the web library is available as a Material 3 `ThemeData`:

```dart
MaterialApp(
  theme: SkyeeTheme.of('navy'),
  home: const HomePage(),
);
```

`SkyeeTheme.names` lists all theme names. Dark themes are detected automatically from their background colour, so you can also offer a switch:

```dart
MaterialApp(
  theme: SkyeeTheme.of('teal'),
  darkTheme: SkyeeTheme.of('teal-dark'),
  themeMode: ThemeMode.system,
);
```

With `ThemeMode.system`, the app follows the device's light or dark setting.

## Let people choose

A simple picker stores the name in state:

```dart
String theme = 'navy';

PopupMenuButton<String>(
  onSelected: (v) => setState(() => theme = v),
  itemBuilder: (_) => [
    for (final n in SkyeeTheme.names) PopupMenuItem(value: n, child: Text(n)),
  ],
);
```

To remember the choice between launches, save the string with a package such as `shared_preferences`.

## An example app

The package folder includes an `example` app with an icon row, a button, a card and a theme menu. Run it with `flutter run` from the `example` folder to see everything working together.

## Updating

When the web project gets new icons, regenerate the package with `npm run flutter` in the web project, then copy the folder again. The generated Dart files carry a header comment saying they should not be edited by hand.

## Limits to know about

- The theme covers the common Material parts: colours, app bar, cards, buttons and inputs. Anything very custom in your app still needs your own styling.
- Each icon is stored as SVG markup text, which keeps the package simple but adds to the app size. Release builds can drop constants that nothing references, but a lookup map such as `byName` references every icon, so avoid it in production code if app size matters.

## Summary

Copy the package, add the path dependency, use `SkyeeIcon` with `SkyeeIcons`, pick colours from `SkyeeColors`, and choose a theme with `SkyeeTheme.of`. Run `flutter analyze` once to confirm everything is fine on your setup.
