import mySnackRack from '../../assets/onboarding/my-snack-rack.webp'
import rareSnackRack from '../../assets/onboarding/rare-snack-rack.webp'
import rareSparkles from '../../assets/rare/sparkles.svg'
import Reveal from './Reveal'

interface ShelfVisualProps {
  src: string
  alt: string
  /** 레어 과자: 등장 시 튀어오름·빛 스침·반짝이를 더한다. */
  rare?: boolean
}

/** 580×280 비율의 카드. */
function ShelfVisual({ src, alt, rare = false }: ShelfVisualProps) {
  const frame = 'aspect-[580/280] w-full overflow-hidden rounded-xl bg-neutral-200'
  const image = (
    <img src={src} alt={alt} width={580} height={280} loading="lazy" decoding="async" className={`${frame} object-cover`} />
  )

  if (!rare) return image

  return (
    <div className="onb-rare onb-rare-pop rounded-xl">
      {image}
      <img
        src={rareSparkles}
        alt=""
        aria-hidden="true"
        className="onb-sparkle pointer-events-none absolute top-2 right-2 w-16 sm:w-24"
      />
    </div>
  )
}

/** 5 매대와 레어 과자 */
export default function ShelfSection() {
  return (
    <section aria-label="내 과자 매대와 레어 과자">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-stretch gap-10 px-5 py-16 sm:px-10 xl:flex-row xl:items-start xl:px-16 min-[1440px]:p-[120px]">
        {/* 오른쪽에 ‘한정 상품’ 라벨(20px)+간격(8px)이 있어, 두 그림의 윗선이 맞도록 28px 내려 둔다. */}
        <Reveal variant="left" className="flex min-w-0 flex-1 flex-col gap-6 break-keep xl:pt-7">
          <div className="flex flex-col gap-2">
            <h2 className="text-title-l text-neutral-900">내 과자 매대</h2>
            <p className="text-body text-neutral-700">찍을 때마다 새로운 과자상이 도감에 쌓여요.</p>
          </div>
          <ShelfVisual src={mySnackRack} alt="내 과자 매대에 과자상이 쌓인 모습" />
        </Reveal>

        <Reveal variant="right" delay={160} className="flex min-w-0 flex-1 flex-col gap-6 break-keep">
          <div className="flex flex-col gap-2">
            <p className="text-caption text-red-500">한정 상품</p>
            <h2 className="text-title-l text-neutral-900">레어 과자 입고!</h2>
            <p className="text-body text-neutral-700">쉽게 만날 수 없는 특별한 과자상을 찾아보세요.</p>
          </div>
          <ShelfVisual src={rareSnackRack} alt="레어 과자가 입고된 매대" rare />
        </Reveal>
      </div>
    </section>
  )
}
