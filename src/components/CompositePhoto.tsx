interface CompositePhotoProps {
  src: string
  alt: string
  /** 크기와 비율을 지정한다. 예: "aspect-square w-full" */
  className?: string
  onError?: () => void
}

export default function CompositePhoto({
  src,
  alt,
  className = '',
  onError,
}: CompositePhotoProps) {
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={onError} />
}
