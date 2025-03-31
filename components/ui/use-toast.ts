// Adapted from shadcn/ui toast component
import { ReactNode } from "react"

export type ToastProps = {
  title?: string
  description?: string
  action?: ReactNode
  variant?: "default" | "destructive"
}

// Simple toast implementation
const toasts: ToastProps[] = []

export function toast(props: ToastProps) {
  // In a real implementation, this would manage a state store
  // For now, we'll just log to console since we're fixing build errors
  console.log('Toast:', props)
  toasts.push(props)
  
  // In development, show toast in console
  if (process.env.NODE_ENV === 'development') {
    console.log(
      `%c Toast: ${props.variant || 'default'} %c ${props.title || ''} `,
      `background: ${props.variant === 'destructive' ? '#f43f5e' : '#22c55e'}; color: white; padding: 2px;`,
      'background: #f8f9fa; color: #000; padding: 2px;',
      props.description || ''
    )
  }
  
  return {
    // Return methods that would normally be available
    dismiss: () => {
      const index = toasts.indexOf(props)
      if (index > -1) {
        toasts.splice(index, 1)
      }
    },
    update: (newProps: ToastProps) => {
      const index = toasts.indexOf(props)
      if (index > -1) {
        toasts[index] = { ...props, ...newProps }
      }
    }
  }
}
