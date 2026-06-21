import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { Check } from 'lucide-react-native';
import { lostFoundSchema, type LostFoundValues } from '@/schemas/codeForms';
import { zodResolver } from '@/lib/form';
import { TextField } from '../ui/TextField';
import { GradientButton } from '../ui/GradientButton';

/** lost_found create/edit form. Submits validated, trimmed values to the caller. */
export function LostFoundForm({
  accent,
  gradient,
  defaultValues,
  submitting,
  submitLabel,
  onSubmit,
}: {
  accent: string;
  gradient: readonly [string, string];
  defaultValues?: Partial<LostFoundValues>;
  submitting?: boolean;
  submitLabel: string;
  onSubmit: (values: LostFoundValues) => void;
}) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LostFoundValues>({
    resolver: zodResolver(lostFoundSchema),
    defaultValues: {
      itemName: defaultValues?.itemName ?? '',
      ownerMessage: defaultValues?.ownerMessage ?? '',
    },
    mode: 'onTouched',
  });

  return (
    <View style={{ gap: 20 }}>
      <Controller
        control={control}
        name="itemName"
        render={({ field }) => (
          <TextField
            label="Item name"
            placeholder="e.g. Black leather wallet"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.itemName?.message}
            accent={accent}
            maxLength={120}
            autoFocus
            returnKeyType="next"
          />
        )}
      />

      <Controller
        control={control}
        name="ownerMessage"
        render={({ field }) => (
          <TextField
            label="Message to the finder"
            placeholder="Optional — e.g. Please call me, happy to give a reward. Thank you!"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.ownerMessage?.message}
            helper="Shown to anyone who scans the code — don't include sensitive personal info."
            accent={accent}
            multiline
            maxLength={2000}
          />
        )}
      />

      <GradientButton
        label={submitLabel}
        gradient={gradient}
        Icon={Check}
        loading={submitting}
        onPress={handleSubmit(onSubmit)}
        style={{ alignSelf: 'stretch', marginTop: 4 }}
      />
    </View>
  );
}
