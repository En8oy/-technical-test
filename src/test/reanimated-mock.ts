/**
 * Minimal Reanimated mock for Jest. The official `react-native-reanimated/mock`
 * (4.7) crashes on init under jest-expo (`setCSSEventHandler` in JSReanimated),
 * so tests use this: animated components render as plain RN components and
 * animations resolve instantly to their final value.
 */
import { FlatList, Image, ScrollView, Text, View } from 'react-native';

type Shared<T> = { value: T; get: () => T; set: (v: T) => void };

function useSharedValue<T>(initial: T): Shared<T> {
  const shared = {
    value: initial,
    get: () => shared.value,
    set: (v: T) => {
      shared.value = v;
    },
  };
  return shared;
}

/** Layout animation builders are chainable no-ops. */
const builder: Record<string, unknown> = new Proxy({}, { get: () => () => builder });

const Animated = {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  createAnimatedComponent: <C>(component: C) => component,
};

// CommonJS shape on purpose: jest.mock() returns this module as-is.
export = {
  __esModule: true,
  default: Animated,
  ...Animated,
  useSharedValue,
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => false,
  withTiming: <T>(value: T) => value,
  withSpring: <T>(value: T) => value,
  withDelay: <T>(_: number, value: T) => value,
  withRepeat: <T>(value: T) => value,
  withSequence: <T>(...values: T[]) => values[values.length - 1],
  interpolateColor: () => 'transparent',
  Easing: { linear: () => 0, ease: () => 0, out: () => () => 0, in: () => () => 0, inOut: () => () => 0 },
  ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
  FadeIn: builder,
  FadeOut: builder,
  FadeInDown: builder,
  FadeInUp: builder,
  FadeOutDown: builder,
  ZoomIn: builder,
  ZoomOut: builder,
  SlideInDown: builder,
  SlideOutDown: builder,
  LinearTransition: builder,
};
export {};
