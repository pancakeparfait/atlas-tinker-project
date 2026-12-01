'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DIFFICULTY_LEVELS } from '@/components/recipes/recipe-form-schema'
import { useRecipe } from '@/lib/queries/recipe-queries'
import type { RecipeSummary } from '@/lib/queries/meal-plan-queries'
import { formatQuantityAsFraction } from '@/lib/utils'
import { ChefHat, ChevronRight, Clock, Utensils } from 'lucide-react'

const INGREDIENT_PREVIEW_LIMIT = 5

function formatMinutes(minutes: number | null): string {
  if (!minutes) return ''
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`
}

function RecipePreview({
  recipe,
}: {
  recipe: RecipeSummary
}): React.JSX.Element {
  const { data: detail, isLoading, error } = useRecipe(recipe.id)
  const primaryImage = detail?.images?.[0]
  const ingredients = detail?.ingredients ?? []
  const previewIngredients = ingredients.slice(0, INGREDIENT_PREVIEW_LIMIT)
  const difficultyLabel =
    DIFFICULTY_LEVELS.find((level) => level.value === recipe.difficultyLevel)
      ?.label ?? recipe.difficultyLevel
  const prepTime = formatMinutes(recipe.prepTimeMinutes)
  const cookTime = formatMinutes(recipe.cookTimeMinutes)

  return (
    <div className="space-y-3">
      {primaryImage ? (
        <Image
          src={`/api/recipes/${recipe.id}/images/${primaryImage.id}`}
          alt={`Photo of ${recipe.title}`}
          width={320}
          height={128}
          className="h-32 w-full rounded object-cover"
        />
      ) : (
        <div
          className="flex h-32 w-full items-center justify-center rounded bg-secondary"
          aria-label={`No photo for ${recipe.title}`}
        >
          <Utensils className="h-8 w-8 text-muted-foreground" aria-hidden />
        </div>
      )}

      <div>
        <h3 className="font-semibold leading-tight">{recipe.title}</h3>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {prepTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              Prep {prepTime}
            </span>
          )}
          {cookTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              Cook {cookTime}
            </span>
          )}
          <span className="flex items-center gap-1">
            <ChefHat className="h-3 w-3" aria-hidden />
            {difficultyLabel}
          </span>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Ingredients
        </p>
        {isLoading ? (
          <p className="mt-1 text-sm text-muted-foreground">
            Loading recipe details...
          </p>
        ) : error ? (
          <p role="alert" className="mt-1 text-sm text-red-500">
            Could not load recipe details.
          </p>
        ) : previewIngredients.length > 0 ? (
          <>
            <ul className="mt-1 space-y-1 text-sm">
              {previewIngredients.map((item) => (
                <li key={item.id}>
                  {item.quantity > 0 && (
                    <>{formatQuantityAsFraction(item.quantity)} </>
                  )}
                  {item.unit ? `${item.unit} ` : ''}
                  {item.ingredient.name}
                  {item.isOptional && (
                    <span className="text-muted-foreground"> (optional)</span>
                  )}
                </li>
              ))}
            </ul>
            {ingredients.length > INGREDIENT_PREVIEW_LIMIT && (
              <p className="mt-1 text-xs text-muted-foreground">
                +{ingredients.length - INGREDIENT_PREVIEW_LIMIT} more
              </p>
            )}
          </>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">
            No ingredients listed.
          </p>
        )}
      </div>

      <Link
        href={`/recipes/${recipe.id}`}
        className="flex items-center text-sm font-medium text-primary hover:underline"
      >
        View full recipe
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  )
}

export interface RecipePopoverProps {
  recipe: RecipeSummary
  children: React.ReactNode
}

export function RecipePopover({
  recipe,
  children,
}: RecipePopoverProps): React.JSX.Element {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <RecipePreview recipe={recipe} />
      </PopoverContent>
    </Popover>
  )
}
