import { useState, useMemo, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useNutritionStore } from '@/stores/use-nutrition-store'
import { FoodEditModal } from '@/components/health/food-edit-modal'
import { FoodCreateModal } from '@/components/health/food-create-modal'
import { FoodDetailDialog } from '@/components/health/food-detail-dialog'
import { RecipeSection } from '@/components/health/recipe-section'
import { FOOD_TAG_PRESETS } from '@/lib/nutrition-utils'
import { Search, Plus, Pencil, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const ITEMS_PER_PAGE = 10

export function NutritionSettingsTab() {
  const { customFoods, fetchCustomFoods } = useNutritionStore()
  const [search, setSearch] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null)
  const [detailFoodId, setDetailFoodId] = useState<string | null>(null)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [page, setPage] = useState(0)

  useEffect(() => {
    fetchCustomFoods()
  }, [fetchCustomFoods])

  const allTags = useMemo(() => {
    const tagSet = new Set<string>(FOOD_TAG_PRESETS)
    customFoods.forEach((f) => (f.tags || []).forEach((t) => tagSet.add(t)))
    return Array.from(tagSet).sort()
  }, [customFoods])

  const filtered = useMemo(() => {
    let result = customFoods
    if (search.trim())
      result = result.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    if (selectedTags.length > 0)
      result = result.filter((f) => selectedTags.every((tag) => (f.tags || []).includes(tag)))
    return result
  }, [customFoods, search, selectedTags])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(page, totalPages - 1)
  const paginated = filtered.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE)

  const editingFood = useMemo(
    () => customFoods.find((f) => f.id === editingFoodId) || null,
    [customFoods, editingFoodId],
  )

  const detailFood = useMemo(
    () => customFoods.find((f) => f.id === detailFoodId) || null,
    [customFoods, detailFoodId],
  )

  const toggleFilterTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
    setPage(0)
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            placeholder="Buscar alimentos..."
            className="rounded-xl pl-9 font-bold"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleFilterTag(tag)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[10px] font-bold border-2 transition-all duration-150',
                selectedTags.includes(tag)
                  ? 'bg-[var(--brand-blue)] text-white border-[var(--brand-blue)]'
                  : 'border-border text-muted-foreground',
              )}
            >
              {tag}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-3xl p-8 text-center">
            <p className="font-bold text-muted-foreground">Nenhum alimento encontrado</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="hidden md:grid grid-cols-[1fr_80px_70px_60px_60px_60px_40px] gap-2 px-4 py-1 text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide">
              <span>Nome</span>
              <span className="text-center">Porção</span>
              <span className="text-center">Kcal</span>
              <span className="text-center">Carbo</span>
              <span className="text-center">Prot</span>
              <span className="text-center">Gord</span>
              <span />
            </div>
            {paginated.map((f) => (
              <div
                key={f.id}
                onClick={() => setDetailFoodId(f.id)}
                className="grid grid-cols-[1fr_70px_55px_45px_45px_45px_32px] md:grid-cols-[1fr_80px_70px_60px_60px_60px_40px] gap-2 items-center bg-card border-2 border-border rounded-3xl px-4 py-2.5 cursor-pointer hover:border-[color-mix(in_srgb,var(--brand-blue)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--brand-blue)_5%,transparent)] transition-all duration-150"
              >
                <span className="font-extrabold text-sm truncate">{f.name}</span>
                <span className="font-bold text-xs text-muted-foreground text-center">
                  {f.baseUnit}
                </span>
                <span className="font-extrabold text-sm text-[var(--brand-red)] text-center">
                  {f.calories}
                </span>
                <span className="font-bold text-xs text-[var(--brand-amber)] text-center">
                  {f.carbsG}g
                </span>
                <span className="font-bold text-xs text-[var(--brand-red)] text-center">
                  {f.proteinG}g
                </span>
                <span className="font-bold text-xs text-[var(--brand-blue)] text-center">
                  {f.fatG}g
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingFoodId(f.id)
                  }}
                  className="p-1.5 rounded-lg hover:bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)] transition-colors flex items-center justify-center"
                >
                  <Pencil className="w-3.5 h-3.5 text-[var(--brand-blue)]" />
                </button>
              </div>
            ))}
            <div className="flex items-center justify-between pt-3 px-1">
              <span className="font-bold text-muted-foreground text-sm">
                {currentPage * ITEMS_PER_PAGE + 1}–
                {Math.min((currentPage + 1) * ITEMS_PER_PAGE, filtered.length)} de {filtered.length}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-xl font-bold disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" /> Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="rounded-xl font-bold disabled:opacity-40"
                >
                  Próximo <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <RecipeSection />

      <button
        onClick={() => setCreateModalOpen(true)}
        className="fixed bottom-20 right-4 z-50 py-3.5 px-5 rounded-3xl bg-[var(--brand-green)] hover:bg-[color-mix(in_srgb,var(--brand-green)_90%,black)] text-white font-extrabold border-b-4 border-[color-mix(in_srgb,var(--brand-green)_75%,black)] active:translate-y-1 active:border-b-0 transition-all duration-150 shadow-lg flex items-center gap-2"
      >
        <Plus className="w-5 h-5" strokeWidth={3} /> Novo Alimento
      </button>

      <FoodCreateModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      <FoodEditModal
        open={!!editingFoodId}
        onOpenChange={(o) => {
          if (!o) setEditingFoodId(null)
        }}
        food={editingFood}
      />
      <FoodDetailDialog
        open={!!detailFoodId}
        onOpenChange={(o) => {
          if (!o) setDetailFoodId(null)
        }}
        food={detailFood}
        onEdit={() => {
          if (detailFoodId) {
            setEditingFoodId(detailFoodId)
            setDetailFoodId(null)
          }
        }}
      />
    </div>
  )
}
