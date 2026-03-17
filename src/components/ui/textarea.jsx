import * as React from "react"

// NOTE: cn function la import karnyachi path barobar asayla pahije
import { cn } from "../../lib/utils.js"

// React.forwardRef vaprun he component ref la swikarel
const Textarea = React.forwardRef(({ className, ...props }, ref) => {
    return (
        <textarea
            ref={ref} // Ref la textarea element var set kara
            data-slot="textarea"
            className={cn(
                // Purn Tailwind Classes jase ahet tase theva
                "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                className
            )}
            {...props}
        />
    )
})
Textarea.displayName = "Textarea" // Component la nav dya

export { Textarea }