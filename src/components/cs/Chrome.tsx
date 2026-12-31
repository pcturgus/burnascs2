import { useI18n, type Lang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export function LiveDot() {
  return (
    <span className="relative flex size-2">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400" />
      <span className="relative inline-flex size-2 rounded-full bg-red-500" />
    </span>
  )
}

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useI18n()
  return (
    <ToggleGroup type="single" value={lang} onValueChange={(v) => v && setLang(v as Lang)} aria-label="Language" className={cn('rounded-md p-0.5', className)}>
      <ToggleGroupItem value="lt" className="rounded px-2 py-1 font-display text-[12px]">LT</ToggleGroupItem>
      <ToggleGroupItem value="en" className="rounded px-2 py-1 font-display text-[12px]">EN</ToggleGroupItem>
    </ToggleGroup>
  )
}
