import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MealSlot } from '../meal-slot'
import { useRecipe } from '@/lib/queries/recipe-queries'
import type { PlannedMealWithRecipe } from '@/lib/queries/meal-plan-queries'

jest.mock('@/lib/queries/recipe-queries', () => ({
  useRecipe: jest.fn(),
}))

const useRecipeMock = useRecipe as jest.Mock

function makeMeal(
  overrides: Partial<PlannedMealWithRecipe> = {}
): PlannedMealWithRecipe {
  return {
    id: 'pm1',
    mealPlanId: 'p1',
    recipeId: 'r1',
    mealDate: '2026-10-21',
    mealType: 'BREAKFAST',
    servingsPlanned: 2,
    notes: null,
    recipe: {
      id: 'r1',
      title: 'Pancakes',
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      difficultyLevel: 'EASY',
    },
    ...overrides,
  }
}

describe('MealSlot', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useRecipeMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    })
  })

  it('shows the meal type label when the slot is empty', () => {
    render(<MealSlot mealType="BREAKFAST" plannedMeals={[]} />)
    expect(screen.getByText('Breakfast')).toBeInTheDocument()
    expect(screen.queryByTestId('meal-slot')?.textContent).toContain(
      'Breakfast'
    )
  })

  it('shows a label for each meal type', () => {
    const { rerender } = render(<MealSlot mealType="LUNCH" plannedMeals={[]} />)
    expect(screen.getByText('Lunch')).toBeInTheDocument()
    rerender(<MealSlot mealType="DINNER" plannedMeals={[]} />)
    expect(screen.getByText('Dinner')).toBeInTheDocument()
  })

  it('renders the assigned recipe title when data exists', () => {
    render(<MealSlot mealType="BREAKFAST" plannedMeals={[makeMeal()]} />)
    expect(screen.getByText('Pancakes')).toBeInTheDocument()
  })

  it('renders notes-only rows (recipe null)', () => {
    render(
      <MealSlot
        mealType="DINNER"
        plannedMeals={[
          makeMeal({
            id: 'pm2',
            recipeId: null,
            recipe: null,
            servingsPlanned: 0,
            notes: 'Order takeout',
          }),
        ]}
      />
    )
    expect(screen.getByText('Order takeout')).toBeInTheDocument()
  })

  it('renders both recipe title and notes on a recipe-backed row', () => {
    render(
      <MealSlot
        mealType="LUNCH"
        plannedMeals={[makeMeal({ notes: 'Double batch' })]}
      />
    )
    expect(screen.getByText('Pancakes')).toBeInTheDocument()
    expect(screen.getByText('Double batch')).toBeInTheDocument()
  })

  it('renders every row when a slot has multiple recipes', () => {
    render(
      <MealSlot
        mealType="DINNER"
        plannedMeals={[
          makeMeal(),
          makeMeal({
            id: 'pm2',
            recipeId: 'r2',
            recipe: {
              id: 'r2',
              title: 'Soup',
              prepTimeMinutes: null,
              cookTimeMinutes: null,
              difficultyLevel: 'EASY',
            },
          }),
        ]}
      />
    )
    expect(screen.getByText('Pancakes')).toBeInTheDocument()
    expect(screen.getByText('Soup')).toBeInTheDocument()
  })

  it('renders with no plannedMeals prop (undefined)', () => {
    render(<MealSlot mealType="LUNCH" />)
    expect(screen.getByText('Lunch')).toBeInTheDocument()
  })

  it('previews a recipe without opening the picker', () => {
    const onAdd = jest.fn()
    render(
      <MealSlot
        mealType="BREAKFAST"
        plannedMeals={[makeMeal()]}
        onAdd={onAdd}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /preview pancakes/i }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(useRecipeMock).toHaveBeenCalledWith('r1')
    expect(screen.getByText(/loading recipe details/i)).toBeInTheDocument()
  })

  it('calls onAdd when the slot is clicked', () => {
    const onAdd = jest.fn()
    render(<MealSlot mealType="LUNCH" onAdd={onAdd} />)
    fireEvent.click(screen.getByTestId('meal-slot'))
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('calls onAdd from the add button', () => {
    const onAdd = jest.fn()
    render(<MealSlot mealType="LUNCH" onAdd={onAdd} />)
    fireEvent.click(screen.getByRole('button', { name: /add to lunch/i }))
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('asks for confirmation before removing a recipe', () => {
    const onRemoveMeal = jest.fn()
    render(
      <MealSlot
        mealType="BREAKFAST"
        plannedMeals={[makeMeal()]}
        onRemoveMeal={onRemoveMeal}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /remove pancakes/i }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText(/remove pancakes\?/i)).toBeInTheDocument()
    expect(onRemoveMeal).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }))
    expect(onRemoveMeal).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'pm1' })
    )
  })

  it('cancels removal when No is clicked', () => {
    const onRemoveMeal = jest.fn()
    render(
      <MealSlot
        mealType="BREAKFAST"
        plannedMeals={[makeMeal()]}
        onRemoveMeal={onRemoveMeal}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /remove pancakes/i }))
    fireEvent.click(screen.getByRole('button', { name: /^no$/i }))
    expect(onRemoveMeal).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('has no out-of-range gating state', () => {
    const onAdd = jest.fn()
    render(<MealSlot mealType="LUNCH" onAdd={onAdd} />)
    const slot = screen.getByTestId('meal-slot')

    expect(slot).not.toHaveAttribute('data-out-of-range')
    expect(slot).not.toHaveAttribute('aria-disabled')
    expect(slot).not.toHaveAttribute('title')
    expect(slot.className).not.toContain('cursor-not-allowed')
    expect(slot.className).toContain('cursor-pointer')
    expect(
      screen.getByRole('button', { name: /add to lunch/i })
    ).toBeInTheDocument()
  })

  it('removes a note from a recipe-backed row without removing the recipe', () => {
    const onRemoveMeal = jest.fn()
    const onRemoveNote = jest.fn()
    const meal = makeMeal({ notes: 'Double batch' })
    render(
      <MealSlot
        mealType="LUNCH"
        plannedMeals={[meal]}
        onRemoveMeal={onRemoveMeal}
        onRemoveNote={onRemoveNote}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /remove note/i }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText(/remove note\?/i)).toBeInTheDocument()
    expect(onRemoveNote).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }))
    expect(onRemoveNote).toHaveBeenCalledWith(meal)
    expect(onRemoveMeal).not.toHaveBeenCalled()
  })

  it('asks for confirmation before removing a note', () => {
    const onRemoveMeal = jest.fn()
    render(
      <MealSlot
        mealType="DINNER"
        plannedMeals={[
          makeMeal({
            id: 'pm2',
            recipeId: null,
            recipe: null,
            servingsPlanned: 0,
            notes: 'Order takeout',
          }),
        ]}
        onRemoveMeal={onRemoveMeal}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /remove note/i }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText(/remove note\?/i)).toBeInTheDocument()
    expect(onRemoveMeal).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }))
    expect(onRemoveMeal).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'pm2', notes: 'Order takeout' })
    )
  })
})
