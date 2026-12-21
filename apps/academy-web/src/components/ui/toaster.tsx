import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      theme="dark"
      toastOptions={{
        style: {
          background: '#0B1C15',
          border: '1px solid rgba(212, 175, 55, 0.15)',
          color: '#CFD9D4',
          fontSize: '13px',
        },
        classNames: {
          toast: 'shadow-[0_8px_32px_rgba(0,0,0,0.3)]',
          success: 'border-[#18b76b]/30!',
          error: 'border-[#DC2626]/30!',
          info: 'border-[#d4af37]/30!',
          warning: 'border-[#f59e0b]/30!',
        },
      }}
    />
  )
}
