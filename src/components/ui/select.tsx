"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function extractLabel(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(extractLabel).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractLabel(node.props.children)
  }
  return ""
}

function extractItemsFromChildren(
  children: React.ReactNode,
  map: Record<string, React.ReactNode> = {}
): Record<string, React.ReactNode> {
  React.Children.forEach(children, (child) => {
    if (!child) return
    if (React.isValidElement(child)) {
      const props = child.props as Record<string, any> | undefined
      if (props) {
        if ("value" in props && props.value !== undefined) {
          const val = props.value
          const label =
            props.label ??
            props.textValue ??
            extractLabel(props.children)
          if (label) {
            map[String(val)] = label
          }
        }
        if (props.children) {
          extractItemsFromChildren(props.children, map)
        }
      }
    }
  })
  return map
}

function Select<Value = any, Multiple extends boolean | undefined = false>({
  children,
  items: itemsProp,
  itemToStringLabel: customItemToStringLabel,
  ...props
}: SelectPrimitive.Root.Props<Value, Multiple>) {
  const extractedItems = React.useMemo(() => {
    const map: Record<string, React.ReactNode> = {}
    extractItemsFromChildren(children, map)
    return map
  }, [children])

  const mergedItems = React.useMemo<Record<string, React.ReactNode>>(() => {
    if (itemsProp && typeof itemsProp === "object" && !Array.isArray(itemsProp)) {
      return { ...extractedItems, ...(itemsProp as Record<string, React.ReactNode>) }
    }
    return extractedItems
  }, [extractedItems, itemsProp])

  const defaultItemToStringLabel = React.useCallback(
    (val: any) => {
      if (customItemToStringLabel) {
        return customItemToStringLabel(val)
      }
      if (mergedItems && mergedItems[val] != null) {
        return typeof mergedItems[val] === "string"
          ? (mergedItems[val] as string)
          : String(mergedItems[val])
      }
      if (val == null || val === "" || (typeof val === "string" && (UUID_REGEX.test(val) || val.length >= 20))) {
        return ""
      }
      return String(val)
    },
    [customItemToStringLabel, mergedItems]
  )

  return (
    <SelectPrimitive.Root
      data-slot="select"
      items={mergedItems}
      itemToStringLabel={defaultItemToStringLabel}
      {...props}
    >
      {children}
    </SelectPrimitive.Root>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "group flex w-full items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-card/40 px-3 py-2 text-xs sm:text-sm text-foreground backdrop-blur-sm transition-all outline-none select-none hover:border-white/[0.15] hover:bg-card/60 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-rose-500/50 aria-invalid:ring-1 aria-invalid:ring-rose-500/30 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-7.5 data-[size=sm]:rounded-md data-[size=sm]:text-xs *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="pointer-events-none size-4 text-muted-foreground shrink-0 opacity-70 group-hover:opacity-100 transition-transform duration-200 group-data-open:rotate-180">
        <ChevronDownIcon className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-[100]"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            "relative isolate z-[100] max-h-(--available-height) w-(--anchor-width) min-w-[8rem] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-xl bg-popover/95 text-popover-foreground border border-emerald-500/20 backdrop-blur-2xl p-1 shadow-2xl ring-1 ring-white/[0.08] duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List className="p-1">{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props & { label?: string; textValue?: string }) {
  const derivedLabel =
    props.label ??
    props.textValue ??
    (typeof children === "string" ? children : extractLabel(children))

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      label={derivedLabel}
      className={cn(
        "relative flex w-full cursor-pointer items-center justify-between rounded-lg py-2 pr-8 pl-3 text-xs outline-none select-none transition-colors data-highlighted:bg-emerald-500/15 data-highlighted:text-emerald-300 focus:bg-emerald-500/15 focus:text-emerald-300 data-disabled:pointer-events-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex-1 truncate">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex size-4 items-center justify-center text-emerald-400">
        <CheckIcon className="size-3.5" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
