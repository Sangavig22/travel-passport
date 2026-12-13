import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Pressable, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import {
  colors,
  createThemedStyles,
  setActiveTheme,
} from '../src/theme/tokens';

test('theme-aware styles use the selected design tokens', () => {
  const styles = createThemedStyles({
    panel: { backgroundColor: '#F5F0E6', borderColor: '#D8DDE0' },
  });
  setActiveTheme('light');
  expect(styles.panel.backgroundColor).toBe('#F5F0E6');
  setActiveTheme('dark');
  expect(styles.panel.backgroundColor).toBe('#101D2C');
  expect(styles.panel.borderColor).toBe('#34475B');
  expect(colors.accent).toBe('#E58A56');
  setActiveTheme('light');
});

function ThemeProbe() {
  const { mode, toggleTheme } = useTheme();
  return (
    <>
      <Text testID="active-theme">{mode}</Text>
      <Pressable testID="theme-toggle" onPress={toggleTheme} />
    </>
  );
}

test('theme selection updates the app and persists across provider restarts', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
  });

  await ReactTestRenderer.act(async () => {
    renderer.root.findByProps({ testID: 'theme-toggle' }).props.onPress();
  });
  expect(
    renderer.root.findByProps({ testID: 'active-theme' }).props.children,
  ).toBe('dark');
  expect(await AsyncStorage.getItem('@travel-passport/theme-mode')).toBe(
    'dark',
  );

  await ReactTestRenderer.act(async () => {
    renderer.unmount();
    renderer = ReactTestRenderer.create(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
  });
  await ReactTestRenderer.act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(
    renderer.root.findByProps({ testID: 'active-theme' }).props.children,
  ).toBe('dark');
  await ReactTestRenderer.act(async () => renderer.unmount());
  setActiveTheme('light');
});
