import { type ComponentProps } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput, type TextStyle } from 'react-native';
import { SANS } from '../theme';

/** A custom font needs one family per weight, so pick it from the style's fontWeight. */
function withFont(style: unknown): TextStyle {
  const flat: TextStyle = StyleSheet.flatten(style as TextStyle) ?? {};
  if (flat.fontFamily) return flat;
  const weight = Number(flat.fontWeight === 'bold' ? 700 : flat.fontWeight) || 400;
  const family = weight >= 700 ? SANS['700'] : weight >= 600 ? SANS['600'] : weight >= 500 ? SANS['500'] : SANS['400'];
  return { ...flat, fontFamily: family, fontWeight: 'normal' };
}

export const Text = ({ style, ...props }: ComponentProps<typeof NativeText>) => <NativeText {...props} style={withFont(style)} />;
export const TextInput = ({ style, ...props }: ComponentProps<typeof NativeTextInput>) => (
  <NativeTextInput {...props} style={withFont(style)} />
);
