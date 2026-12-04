import 'package:flutter/material.dart';
import 'package:skyee/skyee.dart';

void main() => runApp(const DemoApp());

class DemoApp extends StatefulWidget {
  const DemoApp({super.key});
  @override
  State<DemoApp> createState() => _DemoAppState();
}

class _DemoAppState extends State<DemoApp> {
  String theme = 'navy';
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: SkyeeTheme.of(theme),
      home: Scaffold(
        appBar: AppBar(title: const Text('Skyee for Flutter'), actions: [
          PopupMenuButton<String>(onSelected: (v) => setState(() => theme = v), itemBuilder: (_) => [for (final n in SkyeeTheme.names) PopupMenuItem(value: n, child: Text(n))]),
        ]),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          Row(children: [SkyeeIcon(SkyeeIcons.home, size: 32), const SizedBox(width: 12), SkyeeIcon(SkyeeIcons.heart, size: 32, color: SkyeeColors.red[500]), const SizedBox(width: 12), SkyeeIcon(SkyeeIcons.rocket, size: 32, color: SkyeeColors.teal[600])]),
          const SizedBox(height: 16),
          FilledButton.icon(onPressed: () {}, icon: SkyeeIcon(SkyeeIcons.download, size: 20, color: Theme.of(context).colorScheme.onPrimary), label: const Text('Download')),
          const SizedBox(height: 16),
          Card(child: const Padding(padding: EdgeInsets.all(16), child: Text('Cards, buttons and inputs follow the Skyee theme.'))),
        ]),
      ),
    );
  }
}
