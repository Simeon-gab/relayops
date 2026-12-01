'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, ImageIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Product photos: one large view, thumbnails underneath to switch angle, and
 * a full-screen viewer (tap the photo) with arrows. On a keyboard, ← / →
 * move between views and Esc closes.
 */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const count = images.length

  const step = useCallback(
    (delta: number) => setIndex((i) => (i + delta + count) % count),
    [count]
  )

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, step])

  if (count === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border bg-white text-slate-200">
        <ImageIcon className="h-16 w-16" strokeWidth={1} />
      </div>
    )
  }

  return (
    <div className="min-w-0 space-y-3">
      <div className="group relative overflow-hidden rounded-xl border bg-white">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block w-full cursor-zoom-in"
          aria-label="View full screen"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[index]}
            alt={`${alt}, view ${index + 1} of ${count}`}
            className="aspect-[4/3] w-full object-contain"
          />
        </button>

        <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-xs text-white">
          <Expand className="h-3 w-3" />
          {index + 1} / {count}
        </span>

        {count > 1 && (
          <>
            <ArrowButton side="left" onClick={() => step(-1)} small />
            <ArrowButton side="right" onClick={() => step(1)} small />
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show view ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'h-14 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-white transition',
                i === index ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} photos`}
          className="fixed inset-0 z-50 flex touch-none items-center justify-center overscroll-contain bg-black/90"
          onClick={() => setOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[index]}
            alt={`${alt}, view ${index + 1} of ${count}`}
            className="max-h-[88vh] max-w-[94vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80">
            {index + 1} / {count}
          </span>
          {count > 1 && (
            <>
              <ArrowButton side="left" onClick={() => step(-1)} />
              <ArrowButton side="right" onClick={() => step(1)} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ArrowButton({
  side,
  onClick,
  small = false,
}: {
  side: 'left' | 'right'
  onClick: () => void
  small?: boolean
}) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={side === 'left' ? 'Previous view' : 'Next view'}
      className={cn(
        'absolute top-1/2 -translate-y-1/2 rounded-full text-white transition',
        side === 'left' ? 'left-2' : 'right-2',
        small ? 'bg-black/40 p-1.5 hover:bg-black/60' : 'bg-white/10 p-3 hover:bg-white/20'
      )}
    >
      <Icon className={small ? 'h-4 w-4' : 'h-6 w-6'} />
    </button>
  )
}
