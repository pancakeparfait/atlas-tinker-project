import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MealPlanSelector } from '../meal-plan-selector'
import type { MealPlan } from '@/lib/queries/meal-plan-queries'

const plans: MealPlan[] = [
  {
    id: 'p1',
    name: 'Week of Brunch',
    startDate: '2026-10-19',
    endDate: '2026-10-25',
    budgetLimit: null,
    notes: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  {
    id: 'p2',
    name: 'Week of Soup',
    startDate: '2026-10-26',
    endDate: '2026-11-01',
    budgetLimit: null,
    notes: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
]

function renderSelector(
  props: Partial<React.ComponentProps<typeof MealPlanSelector>> = {}
) {
  const onChange = jest.fn()
  const result = render(
    <MealPlanSelector plans={plans} value="p1" onChange={onChange} {...props} />
  )
  return { ...result, onChange }
}

function openOptions() {
  fireEvent.keyDown(screen.getByRole('combobox', { name: /meal plan/i }), {
    key: 'Enter',
  })
}

describe('MealPlanSelector', () => {
  it('shows the active plan in a labelled dropdown', () => {
    renderSelector()

    const trigger = screen.getByRole('combobox', { name: /meal plan/i })
    expect(trigger).toHaveTextContent('Week of Brunch')
    expect(screen.getByText('Meal plan')).toBeInTheDocument()
  })

  it('lists every plan and reports the chosen plan', () => {
    const { onChange } = renderSelector()
    openOptions()

    expect(screen.getAllByRole('option')).toHaveLength(2)

    fireEvent.click(screen.getByRole('option', { name: 'Week of Soup' }))
    expect(onChange).toHaveBeenCalledWith('p2')
  })

  it('renders a placeholder when there are no plans', () => {
    renderSelector({ plans: [], value: null })

    expect(screen.getByTestId('meal-plan-selector')).toHaveTextContent(
      /no meal plans yet/i
    )
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('disables the dropdown when asked', () => {
    renderSelector({ disabled: true })

    expect(screen.getByRole('combobox', { name: /meal plan/i })).toBeDisabled()
  })
})
