import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { RecipePopover } from '../recipe-popover'
import { useRecipe } from '@/lib/queries/recipe-queries'
import type { RecipeSummary } from '@/lib/queries/meal-plan-queries'

jest.mock('@/lib/queries/recipe-queries', () => ({
  useRecipe: jest.fn(),
}))

const useRecipeMock = useRecipe as jest.Mock

const summary: RecipeSummary = {
  id: 'r1',
  title: 'Pancakes',
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  difficultyLevel: 'EASY',
}

function makeIngredient(
  index: number,
  overrides: Record<string, unknown> = {}
) {
  return {
    id: `ri${index}`,
    quantity: 1,
    unit: 'cup',
    isOptional: false,
    ingredient: {
      id: `i${index}`,
      name: `Ingredient ${index}`,
      category: 'PANTRY',
    },
    ...overrides,
  }
}

const detail = {
  id: 'r1',
  title: 'Pancakes',
  mealCategory: 'BREAKFAST',
  servings: 4,
  difficultyLevel: 'EASY',
  instructions: [],
  tags: [],
  isDraft: false,
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  images: [
    { id: 'img-1', order: 0, fileName: 'pancakes.jpg', mimeType: 'image/jpeg' },
  ],
  ingredients: [
    makeIngredient(1, {
      quantity: 1.5,
      ingredient: { id: 'i1', name: 'Flour', category: 'PANTRY' },
    }),
    makeIngredient(2, {
      unit: 'tsp',
      isOptional: true,
      ingredient: { id: 'i2', name: 'Salt', category: 'PANTRY' },
    }),
  ],
}

function mockDetail(overrides: Record<string, unknown> = {}) {
  useRecipeMock.mockReturnValue({
    data: detail,
    isLoading: false,
    error: null,
    ...overrides,
  })
}

function renderPopover() {
  return render(
    <RecipePopover recipe={summary}>
      <button type="button">Preview Pancakes</button>
    </RecipePopover>
  )
}

async function openPopover() {
  fireEvent.click(screen.getByRole('button', { name: /preview pancakes/i }))
  return screen.findByText('View full recipe')
}

describe('RecipePopover', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockDetail()
  })

  it('shows image, times, difficulty, ingredients, and a full-recipe link', async () => {
    renderPopover()
    await openPopover()

    expect(useRecipeMock).toHaveBeenCalledWith('r1')
    const image = screen.getByRole('img', { name: /photo of pancakes/i })
    expect(decodeURIComponent(image.getAttribute('src') ?? '')).toContain(
      '/api/recipes/r1/images/img-1'
    )
    expect(screen.getByText('Prep 10 min')).toBeInTheDocument()
    expect(screen.getByText('Cook 15 min')).toBeInTheDocument()
    expect(screen.getByText('Easy')).toBeInTheDocument()
    expect(screen.getByText(/flour/i)).toBeInTheDocument()
    expect(screen.getByText(/salt/i)).toBeInTheDocument()
    expect(screen.getByText(/\(optional\)/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /view full recipe/i })
    ).toHaveAttribute('href', '/recipes/r1')
  })

  it('shows a placeholder when the recipe has no image', async () => {
    mockDetail({
      data: { ...detail, images: [] },
    })
    renderPopover()
    await openPopover()

    expect(screen.getByLabelText(/no photo for pancakes/i)).toBeInTheDocument()
    expect(
      screen.queryByRole('img', { name: /photo of pancakes/i })
    ).not.toBeInTheDocument()
  })

  it('shows a loading state while recipe details load', async () => {
    mockDetail({ data: undefined, isLoading: true })
    renderPopover()
    await openPopover()

    expect(screen.getByText(/loading recipe details/i)).toBeInTheDocument()
    expect(screen.getByText('Prep 10 min')).toBeInTheDocument()
  })

  it('shows an error state when details fail to load', async () => {
    mockDetail({ data: undefined, isLoading: false, error: new Error('boom') })
    renderPopover()
    await openPopover()

    expect(screen.getByRole('alert')).toHaveTextContent(
      /could not load recipe details/i
    )
  })

  it('shows an empty state when the recipe has no ingredients', async () => {
    mockDetail({ data: { ...detail, ingredients: [] } })
    renderPopover()
    await openPopover()

    expect(screen.getByText(/no ingredients listed/i)).toBeInTheDocument()
  })

  it('limits the ingredient preview and reports the remainder', async () => {
    const ingredients = Array.from({ length: 7 }, (_, index) =>
      makeIngredient(index + 1)
    )
    mockDetail({ data: { ...detail, ingredients } })
    renderPopover()
    await openPopover()

    expect(screen.getByText(/Ingredient 1/)).toBeInTheDocument()
    expect(screen.getByText(/Ingredient 5/)).toBeInTheDocument()
    expect(screen.queryByText(/Ingredient 6/)).not.toBeInTheDocument()
    expect(screen.getByText('+2 more')).toBeInTheDocument()
  })
})
