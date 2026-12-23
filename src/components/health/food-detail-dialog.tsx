import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useNutritionStore, type CustomFood } from '@/stores/use-nutrition-store'
import { Pencil, Trash2, Flame } from 'lucide-react'
import { toast } from 'sonner'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  food: CustomFood | null
  onEdit: () => void
}

export function FoodDetailDialog({ open, onOpenChange, food, onEdit }: Props) {
  const { deleteCustomFood } = useNutritionStore()

  const handleDelete = () => {
    if (!food) return
    onOpenChange(false)
    deleteCustomFood(food.id)
    toast.success('Alimento excluído! 🗑️')
  }

  if (!food) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{food.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-muted-foreground">Porção base:</span>
            <span className="font-extrabold">{food.baseUnit}</span>
          </div>

          <div className="bg-[color-mix(in_srgb,var(--brand-red)_10%,transparent)] rounded-2xl p-4 flex items-center justify-center gap-2">
            <Flame className="w-6 h-6 text-[var(--brand-red)]" />
            <span className="text-2xl font-extrabold text-[var(--brand-red)]">{food.calories}</span>
            <span className="font-bold text-muted-foreground">kcal</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[color-mix(in_srgb,var(--brand-amber)_10%,transparent)] rounded-2xl p-3 text-center">
              <p className="font-bold text-muted-foreground">Carbo</p>
              <p className="text-xl font-extrabold text-[var(--brand-amber)]">{food.carbsG}g</p>
            </div>
            <div className="bg-[color-mix(in_srgb,var(--brand-red)_10%,transparent)] rounded-2xl p-3 text-center">
              <p className="font-bold text-muted-foreground">Prot</p>
              <p className="text-xl font-extrabold text-[var(--brand-red)]">{food.proteinG}g</p>
            </div>
            <div className="bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)] rounded-2xl p-3 text-center">
              <p className="font-bold text-muted-foreground">Gord</p>
              <p className="text-xl font-extrabold text-[var(--brand-blue)]">{food.fatG}g</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[color-mix(in_srgb,var(--brand-green)_10%,transparent)] rounded-2xl p-3 text-center">
              <p className="font-bold text-muted-foreground">Fibras</p>
              <p className="text-lg font-extrabold text-[var(--brand-green)]">{food.fibersG}g</p>
            </div>
            <div className="bg-muted/30 rounded-2xl p-3 text-center">
              <p className="font-bold text-muted-foreground">Sódio</p>
              <p className="text-lg font-extrabold">{food.sodiumMg}mg</p>
            </div>
          </div>

          {food.allergens && (
            <div className="bg-[color-mix(in_srgb,var(--brand-red)_5%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-red)_20%,transparent)] rounded-2xl p-3">
              <p className="font-bold text-muted-foreground mb-1">Alérgenos / Contraindicações</p>
              <p className="font-extrabold text-[var(--brand-red)]">{food.allergens}</p>
            </div>
          )}

          {food.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {food.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)] text-[var(--brand-blue)] font-bold"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={onEdit}
              className="flex-1 py-5 rounded-3xl bg-[var(--brand-blue)] hover:bg-[color-mix(in_srgb,var(--brand-blue)_90%,black)] text-white font-extrabold border-b-4 border-[color-mix(in_srgb,var(--brand-blue)_75%,black)] active:translate-y-1 active:border-b-0 transition-all duration-150"
            >
              <Pencil className="w-5 h-5 mr-2" /> Editar
            </Button>
            <Button
              onClick={handleDelete}
              className="py-5 px-5 rounded-3xl bg-[var(--brand-red)] hover:bg-[color-mix(in_srgb,var(--brand-red)_90%,black)] text-white font-extrabold border-b-4 border-[color-mix(in_srgb,var(--brand-red)_75%,black)] active:translate-y-1 active:border-b-0 transition-all duration-150"
            >
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
