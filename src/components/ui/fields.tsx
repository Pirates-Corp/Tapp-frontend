'use client'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { Checkbox } from './checkbox'
import { Input } from './input'
import { NativeSelect } from './native-select'
import { Switch as Toggle } from './switch'
import { Textarea } from './textarea'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

/* A label together with each of the basic inputs, as used in every form. */
const LABEL = 'grid min-w-0 content-start gap-1 text-[15px] font-medium'

export function Field({ label, ...p }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className={LABEL}>
      {label}
      <Input {...p} />
    </label>
  )
}

export function Area({ label, ...p }: { label: string } & ComponentProps<'textarea'>) {
  return (
    <label className={LABEL}>
      {label}
      <Textarea {...p} />
    </label>
  )
}

export type Options<T extends string> = readonly (readonly [T, string])[]

export function Select<T extends string>({ label, options, value, onChange, ...p }: { label: string; options: Options<T>; value: T; onChange: (v: T) => void } & Omit<ComponentProps<'select'>, 'onChange' | 'value'>) {
  return (
    <label className={LABEL}>
      {label}
      <NativeSelect value={value} onChange={(e) => onChange(e.target.value as T)} {...p}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </NativeSelect>
    </label>
  )
}

export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Options<T>; value: T; onChange: (v: T) => void }) {
  return (
    <ToggleGroup type="single" aria-label={label} value={value} onValueChange={(v) => v && onChange(v as T)}>
      {options.map(([v, text]) => (
        <ToggleGroupItem key={v} value={v}>
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function Check({ children, checked, onChange }: { children: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId()
  return (
    <div className="flex min-h-12 items-start gap-3 py-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      <label htmlFor={id}>{children}</label>
    </div>
  )
}

export function Switch({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId()
  return (
    <div className="flex min-h-12 items-center gap-3 border-t pt-3">
      <Toggle id={id} aria-describedby={`${id}-text`} checked={checked} onCheckedChange={onChange} />
      <div>
        <label htmlFor={id} className="font-bold">
          {title}
        </label>
        <p id={`${id}-text`} className="text-sm text-muted-foreground">
          {text}
        </p>
      </div>
    </div>
  )
}

export function ErrorText({ children }: { children?: ReactNode }) {
  return children ? (
    <p role="alert" className="error" ref={(n) => n?.scrollIntoView({ block: 'nearest' })}>
      {children}
    </p>
  ) : null
}
