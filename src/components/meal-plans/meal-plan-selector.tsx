'use client'

import React from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { MealPlan } from '@/lib/queries/meal-plan-queries'

export interface MealPlanSelectorProps {
  plans: MealPlan[]
  value: string | null
  onChange: (planId: string) => void
  disabled?: boolean
}

export function MealPlanSelector({
  plans,
  value,
  onChange,
  disabled = false,
}: MealPlanSelectorProps): React.JSX.Element {
  const labelId = React.useId()
  const hasPlans = plans.length > 0

  return (
    <div
      data-testid="meal-plan-selector"
      role="group"
      aria-label="Meal plan selector"
      className="flex flex-wrap items-center gap-2 text-sm"
    >
      <span id={labelId} className="text-muted-foreground">
        Meal plan
      </span>
      {hasPlans ? (
        <Select
          value={value ?? undefined}
          onValueChange={onChange}
          disabled={disabled}
        >
          <SelectTrigger
            aria-labelledby={labelId}
            className="h-9 w-full sm:w-64"
          >
            <SelectValue placeholder="Select a meal plan" />
          </SelectTrigger>
          <SelectContent>
            {plans.map((plan) => (
              <SelectItem key={plan.id} value={plan.id}>
                {plan.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <span className="rounded-md border px-3 py-2 text-muted-foreground">
          No meal plans yet
        </span>
      )}
    </div>
  )
}
