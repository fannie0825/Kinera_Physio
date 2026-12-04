import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, MAX_CONTENT_WIDTH, radii, spacing } from '@/theme/tokens';

import { IconButton } from './button';
import { Icon, type IconName, Text } from './text';

/* -------------------------------------------------------------------------- */
/* Screen                                                                      */
/* -------------------------------------------------------------------------- */

export interface ScreenProps {
  children: ReactNode;
  header?: ReactNode;
  /** Sticky footer rendered below the scroll view (e.g. primary CTA). */
  footer?: ReactNode;
  scroll?: boolean;
  /** Vertical gap between direct children. Defaults to gutter-md (16). */
  gap?: number;
  /** Add bottom safe-area padding. Disable when a persistent bottom nav handles it. */
  bottomInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Page scaffold: safe areas, sticky header/footer, centered 390–480px mobile column. */
export function Screen({
  children,
  header,
  footer,
  scroll = true,
  gap = spacing.md,
  bottomInset = true,
  contentStyle,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = bottomInset && !footer ? insets.bottom : 0;
  const body = (
    <View style={[styles.column, { gap }, contentStyle]}>{children}</View>
  );
  return (
    <View testID={testID} style={[styles.root, { paddingTop: insets.top }]}>
      {header}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: spacing.lg + bottomPad }]}
            keyboardShouldPersistTaps="handled">
            {body}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.scrollContent, { paddingBottom: bottomPad }]}>{body}</View>
        )}
        {footer ? (
          <View style={[styles.footer, { paddingBottom: (bottomInset ? insets.bottom : 0) + 12 }]}>
            <View style={styles.footerInner}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Header                                                                      */
/* -------------------------------------------------------------------------- */

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <View style={[styles.brandMark, { width: size, height: size }]}>
      <Icon name="accessibility-new" size={Math.round(size * 0.6)} color="onPrimary" />
    </View>
  );
}

export interface AppHeaderProps {
  /** Brand header ("Kinera Physio" lockup) instead of a titled page header. */
  brand?: boolean;
  title?: string;
  subtitle?: string;
  /** Shows a back button. Pass a function or `true` for router.back(). */
  onBack?: (() => void) | true;
  backLabel?: string;
  right?: ReactNode;
}

export function AppHeader({ brand, title, subtitle, onBack, backLabel = 'Back', right }: AppHeaderProps) {
  const handleBack = onBack === true ? () => (router.canGoBack() ? router.back() : router.replace('/')) : onBack;
  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <View style={styles.headerLeft}>
          {handleBack ? <IconButton icon="arrow-back" accessibilityLabel={backLabel} onPress={handleBack} /> : null}
          {brand ? (
            <View style={styles.brandRow}>
              <BrandMark />
              <Text variant="titleMd">Kinera Physio</Text>
            </View>
          ) : (
            <View style={styles.headerTitles}>
              {title ? (
                <Text variant="headlineMd" accessibilityRole="header" numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          )}
        </View>
        {right ? <View style={styles.headerRight}>{right}</View> : null}
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Bottom navigation (patient workspace)                                       */
/* -------------------------------------------------------------------------- */

export interface BottomNavItem {
  label: string;
  icon: IconName;
  href: string;
  /** Path prefix/equality used to determine the active tab. */
  match: (pathname: string) => boolean;
}

export function BottomNav({ items }: { items: BottomNavItem[] }) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Primary navigation"
      style={[styles.bottomNav, { paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.bottomNavInner}>
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <Pressable
              key={item.href}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              onPress={() => {
                if (!active) router.replace(item.href as never);
              }}
              style={({ pressed }) => [
                styles.bottomNavItem,
                active
                  ? { backgroundColor: 'rgba(0, 40, 142, 0.1)' }
                  : pressed
                    ? { backgroundColor: colors.surfaceContainerLow }
                    : null,
              ]}>
              <Icon name={item.icon} size={22} color={active ? 'primary' : 'onSurfaceVariant'} />
              <Text variant="labelSm" color={active ? 'primary' : 'onSurfaceVariant'}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.page, paddingTop: spacing.md, flexGrow: 1 },
  column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', flexGrow: 1 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariantSoft,
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.page,
    paddingTop: 12,
  },
  footerInner: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', gap: spacing.sm },
  header: {
    backgroundColor: 'rgba(246, 248, 252, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariantFaint,
    paddingHorizontal: spacing.page,
    paddingVertical: 12,
  },
  headerInner: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 36,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
  headerTitles: { flex: 1, minWidth: 0 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandMark: {
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNav: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariantSoft,
    paddingHorizontal: spacing.md,
    paddingTop: 8,
  },
  bottomNavInner: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
});
