import { useState } from 'react'

interface CompositePhotoProps {
  src?: string | null
  alt: string
  /** 크기와 비율을 지정한다. 예: "aspect-square w-full" */
  className?: string
}

/** 사진이 없거나 불러오지 못하면 같은 크기의 회색 칸을 보여준다. */
export default function CompositePhoto({ src, alt, className = '' }: CompositePhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string>()

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt={alt}
        className={`object-cover ${className}`}
        onError={() => setFailedSrc(src)}
      />
    )
  }

  return (
    <div
      className={`flex items-center justify-center bg-neutral-200 text-center text-caption text-neutral-600 ${className}`}
    >
      {alt}
    </div>
  )
}
