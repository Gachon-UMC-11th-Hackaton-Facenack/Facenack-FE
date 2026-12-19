// TODO: 닮은 이유 2·3번 카드의 설명 문구가 확정되지 않았다. 확정되면 description만 바꾼다.
const PLACEHOLDER_DESCRIPTION = '닮은 이유 설명이 들어갈 자리예요.'

const REASONS = [
  { title: '둥글게 내려온 앞머리', description: '초코 갓의 동그란 곡선과 닮았어요.' },
  { title: '갸름한 얼굴선', description: PLACEHOLDER_DESCRIPTION },
  { title: '부드러운 눈매', description: PLACEHOLDER_DESCRIPTION },
] as const

/** 3 결과 예시 */
export default function ResultExampleSection() {
  return (
    <section aria-labelledby="onboarding-result-title">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-12 px-5 py-16 sm:px-10 xl:flex-row xl:px-16 min-[1440px]:p-[120px]">
        {/* TODO: 결과 예시 이미지 및 파일명 미정. 확정되면 src/assets/onboarding/ 아래에 넣고 이 칸을 <img>로 바꾼다. (600×600) */}
        <div
          role="img"
          aria-label="결과 예시 사진 (준비 중)"
          className="flex aspect-square w-full max-w-[600px] shrink-0 items-center justify-center rounded-xl bg-neutral-200 text-neutral-600"
        >
          결과 예시 사진
        </div>

        <div className="flex w-full max-w-[496px] flex-col gap-10 break-keep">
          <div className="flex flex-col gap-2">
            <p className="text-heading text-primary-600">이런 결과를 받아요</p>
            <h2
              id="onboarding-result-title"
              className="text-[32px] leading-10 text-neutral-900 sm:text-display"
            >
              초코버섯상
            </h2>
          </div>
          <ul className="flex flex-col gap-3">
            {REASONS.map((reason) => (
              <li
                key={reason.title}
                className="flex w-full flex-col gap-1 rounded-xl bg-neutral-100 px-6 py-5"
              >
                <h3 className="text-heading text-neutral-900">{reason.title}</h3>
                <p className="text-body text-neutral-700">{reason.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
