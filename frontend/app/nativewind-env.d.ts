// / <reference types="nativewind/types" />

import type {
  ViewProps as RNViewProps,
  TextProps as RNTextProps,
  TouchableOpacityProps as RNTouchableOpacityProps,
  TouchableHighlightProps as RNTouchableHighlightProps,
  ScrollViewProps as RNScrollViewProps,
  TextInputProps as RNTextInputProps,
  ImageProps as RNImageProps,
  SwitchProps as RNSwitchProps,
  ModalProps as RNModalProps,
  FlatListProps as RNFlatListProps,
  SectionListProps as RNSectionListProps,
  ActivityIndicatorProps as RNActivityIndicatorProps,
  ButtonProps as RNButtonProps,
} from 'react-native';

// See https://docs.nativewind.dev/advanced/style-object/d-ts-files
declare module 'react-native' {
  interface ViewProps extends RNViewProps {
    className?: string;
  }

  interface TextProps extends RNTextProps {
    className?: string;
  }

  interface TouchableOpacityProps extends RNTouchableOpacityProps {
    className?: string;
  }

  interface TouchableHighlightProps extends RNTouchableHighlightProps {
    className?: string;
  }

  interface ScrollViewProps extends RNScrollViewProps {
    className?: string;
  }

  interface TextInputProps extends RNTextInputProps {
    className?: string;
  }

  interface ImageProps extends RNImageProps {
    className?: string;
  }

  interface SwitchProps extends RNSwitchProps {
    className?: string;
  }

  interface ModalProps extends RNModalProps {
    className?: string;
  }

  interface FlatListProps<ItemT> extends RNFlatListProps<ItemT> {
    className?: string;
  }

  interface SectionListProps<ItemT> extends RNSectionListProps<ItemT> {
    className?: string;
  }

  interface ActivityIndicatorProps extends RNActivityIndicatorProps {
    className?: string;
  }

  interface ButtonProps extends RNButtonProps {
    className?: string;
  }
}
