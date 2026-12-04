import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Draws a Skyee icon. Colour and size follow the surrounding [IconTheme] unless you set them.
///
///   SkyeeIcon(SkyeeIcons.home, size: 28, color: Colors.black)
class SkyeeIcon extends StatelessWidget {
  const SkyeeIcon(this.markup, {super.key, this.size, this.color, this.strokeWidth = 2, this.semanticLabel});
  final String markup;
  final double? size;
  final Color? color;
  final double strokeWidth;
  final String? semanticLabel;

  static String _hex(Color c) {
    final v = c.toARGB32() & 0xFFFFFF;
    return '#${v.toRadixString(16).padLeft(6, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final theme = IconTheme.of(context);
    final s = size ?? theme.size ?? 24;
    final c = color ?? theme.color ?? const Color(0xFF000000);
    final svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${_hex(c)}" '
        'stroke-width="$strokeWidth" stroke-linecap="round" stroke-linejoin="round">$markup</svg>';
    return SvgPicture.string(svg, width: s, height: s, semanticsLabel: semanticLabel);
  }
}
