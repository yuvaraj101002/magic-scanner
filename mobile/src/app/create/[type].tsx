import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Hammer } from 'lucide-react-native';
import { getType } from '@/constants/codeTypes';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { PressableScale } from '@/components/ui/PressableScale';
import { FadeInUp } from '@/components/motion';
import { LoadingCards } from '@/components/StateViews';
import { LostFoundForm } from '@/components/forms/LostFoundForm';
import { useCode, useCreateCode, usePatchCode } from '@/hooks/useApi';
import { apiErrorMessage } from '@/lib/api';
import type { LostFoundValues } from '@/schemas/codeForms';

export default function CreateTypeScreen() {
  const { type, id } = useLocalSearchParams<{ type: string; id?: string }>();
  const router = useRouter();
  const def = getType(type);
  const insets = useSafeAreaInsets();
  const isEdit = !!id;

  const codeQ = useCode(id ?? '');
  const create = useCreateCode();
  const patch = usePatchCode(id ?? '');
  const submitting = create.isPending || patch.isPending;
  const submitError = (create.error ?? patch.error) as unknown;

  const onSubmitLostFound = (v: LostFoundValues) => {
    const payload: Record<string, unknown> = { itemName: v.itemName };
    if (v.ownerMessage && v.ownerMessage.trim()) payload.ownerMessage = v.ownerMessage.trim();
    const body = { title: v.itemName, payload };

    if (isEdit) {
      patch.mutate(body, { onSuccess: () => router.back() });
    } else {
      create.mutate(
        { type: 'lost_found', ...body },
        { onSuccess: (code) => router.replace({ pathname: '/code/[id]', params: { id: code.id } }) },
      );
    }
  };

  const loadingForEdit = isEdit && codeQ.isLoading;
  const editDefaults: Partial<LostFoundValues> | undefined =
    isEdit && codeQ.data
      ? {
          itemName: String(
            (codeQ.data.payload as Record<string, unknown>)?.itemName ?? codeQ.data.title ?? '',
          ),
          ownerMessage: String((codeQ.data.payload as Record<string, unknown>)?.ownerMessage ?? ''),
        }
      : undefined;

  return (
    <GradientBackground accent={def?.accent}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingTop: insets.top + 14,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 48,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <PressableScale accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}>
            <ChevronLeft size={24} color="#C9C9DA" />
          </PressableScale>

          {def ? (
            <View style={{ flex: 1 }}>
              <FadeInUp delay={40}>
                <View style={[styles.iconChip, { backgroundColor: def.accentSoft }]}>
                  <def.Icon size={30} color={def.accent} />
                </View>
                <AppText variant="eyebrow" className="mt-5" style={{ color: def.accent }}>
                  {isEdit ? 'Edit code' : 'New code'}
                </AppText>
                <AppText variant="hero" className="mt-1">
                  {def.name}
                </AppText>
                <AppText variant="muted" className="mt-2">
                  {def.tagline}
                </AppText>
              </FadeInUp>

              <FadeInUp delay={140} style={{ marginTop: 28 }}>
                {def.key === 'lost_found' ? (
                  loadingForEdit ? (
                    <LoadingCards count={2} />
                  ) : (
                    <View>
                      <LostFoundForm
                        accent={def.accent}
                        gradient={def.gradient}
                        defaultValues={editDefaults}
                        submitting={submitting}
                        submitLabel={isEdit ? 'Save changes' : 'Create code'}
                        onSubmit={onSubmitLostFound}
                      />
                      {submitError ? (
                        <AppText variant="muted" style={{ color: '#F87171', marginTop: 14 }}>
                          Couldn&apos;t save — {apiErrorMessage(submitError)}
                        </AppText>
                      ) : null}
                    </View>
                  )
                ) : (
                  <GlassCard className="flex-row gap-3 p-5">
                    <Hammer size={20} color={def.accent} style={{ marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <AppText variant="heading">Form coming soon</AppText>
                      <AppText variant="muted" className="mt-1">
                        The {def.name} form lands in an upcoming step. Lost &amp; Found is fully live
                        now — the theming, routing, QR, and API are ready for the rest.
                      </AppText>
                    </View>
                  </GlassCard>
                )}
              </FadeInUp>
            </View>
          ) : (
            <View style={{ paddingTop: 80, alignItems: 'center' }}>
              <AppText variant="heading">Unknown code type</AppText>
              <AppText variant="muted" className="mt-1">
                “{type}” isn&apos;t a recognized type.
              </AppText>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  iconChip: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
});
