// TODO: my-snack-rack.svg / rare-snack-rack.svg는 공유받은 zip의 src/assets/onboarding/에 없다.
//       파일을 넣은 뒤 아래 두 줄을 풀고 SRC 상수를 import 이름으로 바꾼다. (없는 파일을 import하면 빌드가 깨진다.)
// import mySnackRack from '../../assets/onboarding/my-snack-rack.svg'
// import rareSnackRack from '../../assets/onboarding/rare-snack-rack.svg'
const MY_SNACK_RACK_SRC: string | undefined = undefined
const RARE_SNACK_RACK_SRC: string | undefined = undefined

interface ShelfVisualProps {
  src?: string
  alt: string
  fallbackLabel: string
}

/** 580×280 비율의 카드. 에셋이 오기 전에는 회색 칸을 보여 준다. */
function ShelfVisual({ src, alt, fallbackLabel }: ShelfVisualProps) {
  const frame = 'aspect-[580/280] w-full overflow-hidden rounded-xl bg-neutral-200'

  if (src) return <img src={src} alt={alt} width={580} height={280} className={`${frame} object-cover`} />

  return (
    <div role="img" aria-label={`${alt} (준비 중)`} className={`${frame} flex items-center justify-center text-neutral-600`}>
      {fallbackLabel}
    </div>
  )
}

/** 5 매대와 레어 과자 */
export default function ShelfSection() {
  return (
    <section aria-label="내 과자 매대와 레어 과자">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-stretch gap-10 px-5 py-16 sm:px-10 xl:flex-row xl:items-start xl:px-16 min-[1440px]:p-[120px]">
        {/* 오른쪽에 ‘한정 상품’ 라벨(20px)+간격(8px)이 있어, 두 그림의 윗선이 맞도록 28px 내려 둔다. */}
        <div className="flex min-w-0 flex-1 flex-col gap-6 break-keep xl:pt-7">
          <div className="flex flex-col gap-2">
            <h2 className="text-title-l text-neutral-900">내 과자 매대</h2>
            <p className="text-body text-neutral-700">찍을 때마다 새로운 과자상이 도감에 쌓여요.</p>
          </div>
          <ShelfVisual src={MY_SNACK_RACK_SRC} alt="내 과자 매대에 과자상이 쌓인 모습" fallbackLabel="과자 매대 일러스트" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-6 break-keep">
          <div className="flex flex-col gap-2">
            <p className="text-caption text-red-500">한정 상품</p>
            <h2 className="text-title-l text-neutral-900">레어 과자 입고!</h2>
            <p className="text-body text-neutral-700">쉽게 만날 수 없는 특별한 과자상을 찾아보세요.</p>
          </div>
          <ShelfVisual src={RARE_SNACK_RACK_SRC} alt="레어 과자가 입고된 매대" fallbackLabel="레어 과자 일러스트" />
        </div>
      </div>
    </section>
  )
}
