import { Feather } from '@react-native-vector-icons/feather';
import type { ComponentProps } from 'react';

type FeatherName = ComponentProps<typeof Feather>['name'];

type AppIconProps = {
  name: FeatherName;
  color: string;
  size?: number;
};

export function AppIcon({ name, color, size = 20 }: AppIconProps) {
  return <Feather name={name} color={color} size={size} />;
}
