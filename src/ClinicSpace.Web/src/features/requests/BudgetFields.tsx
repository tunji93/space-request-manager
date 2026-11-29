import { useFormContext } from 'react-hook-form'

import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

export function BudgetFields() {
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<CreateRequestFormValues>()

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <FormField
        id="costCode"
        label="Cost code"
        required
        error={errors.costCode?.message}
      >
        <TextInput
          {...register('costCode')}
          id="costCode"
          maxLength={50}
          required
          disabled={isSubmitting}
          invalid={!!errors.costCode}
          aria-describedby={
            errors.costCode
              ? 'costCode-error'
              : undefined
          }
        />
      </FormField>

      <FormField
        id="budgetHolderName"
        label="Budget holder name"
        required
        error={errors.budgetHolderName?.message}
      >
        <TextInput
          {...register('budgetHolderName')}
          id="budgetHolderName"
          maxLength={150}
          required
          disabled={isSubmitting}
          invalid={!!errors.budgetHolderName}
          aria-describedby={
            errors.budgetHolderName
              ? 'budgetHolderName-error'
              : undefined
          }
        />
      </FormField>

      <div className="md:col-span-2">
        <FormField
          id="budgetHolderEmail"
          label="Budget holder email"
          required
          error={errors.budgetHolderEmail?.message}
        >
          <TextInput
            {...register('budgetHolderEmail')}
            id="budgetHolderEmail"
            type="email"
            maxLength={256}
            required
            disabled={isSubmitting}
            invalid={!!errors.budgetHolderEmail}
            aria-describedby={
              errors.budgetHolderEmail
                ? 'budgetHolderEmail-error'
                : undefined
            }
          />
        </FormField>
      </div>
    </div>
  )
}