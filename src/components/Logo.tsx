import symbol from '../assets/logo.webp'

interface LogoProps {
  variant?: 'full' | 'symbol'
}

export default function Logo({ variant = 'full' }: LogoProps) {
  if (variant === 'symbol') {
    return <img src={symbol} alt="페이스낵" width={96} height={96} />
  }

  return (
    <span className="inline-flex items-center gap-2 text-title-m">
      <img src={symbol} alt="" width={48} height={48} />
      페이스낵
    </span>
  )
}
