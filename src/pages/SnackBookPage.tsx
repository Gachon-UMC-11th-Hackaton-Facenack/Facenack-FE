import { useEffect, useState } from 'react'
import { getSnackBook, type SnackBookItem } from '../api/snackBook'
import Button from '../components/Button'
import CompositePhoto from '../components/CompositePhoto'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import StoreBackground from '../components/StoreBackground'
import { useMember } from '../hooks/useMember'

/** 일반 과자는 한 줄에 9개씩 매대에 올린다. */
const SHELF_SIZE = 9

export default function SnackBookPage() {
  const { nickname, logout } = useMember()
  const [snacks, setSnacks] = useState<SnackBookItem[]>()
  const [isFailed, setIsFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let ignore = false
    getSnackBook().then(
      (data) => {
        if (!ignore) setSnacks(data.snacks)
      },
      () => {
        if (!ignore) setIsFailed(true)
      },
    )
    return () => {
      ignore = true
    }
  }, [retry])

  const header = <Header nickname={nickname} onLogout={logout} />

  if (!snacks) {
    return (
      <>
        {header}
        {isFailed ? (
          <main className="py-24">
            <EmptyState
              pose="sad"
              title="잠시 문제가 생겼어요."
              description="다시 시도해 주세요."
              action={
                <Button
                  onClick={() => {
                    setIsFailed(false)
                    setRetry((count) => count + 1)
                  }}
                >
                  다시 시도
                </Button>
              }
            />
          </main>
        ) : (
          <p className="py-40 text-center text-neutral-600">불러오는 중...</p>
        )}
      </>
    )
  }

  const normal = snacks.filter((snack) => snack.snackGrade === 'NORMAL')
  // 꽝도 레어 칸에 함께 둔다.
  const rare = snacks.filter((snack) => snack.snackGrade !== 'NORMAL')
  const shelves = Array.from({ length: Math.ceil(normal.length / SHELF_SIZE) }, (_, row) =>
    normal.slice(row * SHELF_SIZE, (row + 1) * SHELF_SIZE),
  )
  const collectedCount = snacks.filter((snack) => snack.collected).length

  return (
    <>
      {header}
      <StoreBackground variant="long">
        <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
          <main className="mx-auto w-[1280px] rounded-xl border border-primary-200 bg-white p-[31px]">
            <div className="flex items-center justify-between">
              <h1 className="text-title-l">과자 도감</h1>
              <Progress collected={collectedCount} total={snacks.length} />
            </div>

            <section
              aria-label="일반 과자 매대"
              className="mt-7 rounded-[20px] bg-primary-100 px-7 pt-7 pb-[27px]"
            >
              <h2 className="text-heading">일반 과자 매대 ({normal.length}종)</h2>
              <div className="mt-[18px] flex flex-col gap-[18px]">
                {shelves.map((shelf, row) => (
                  <div key={row}>
                    <ul className="flex gap-2.5">
                      {shelf.map((snack) => (
                        <li key={snack.snackId}>
                          <NormalCard snack={snack} />
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 h-2.5 rounded-full bg-primary-300" />
                  </div>
                ))}
              </div>
            </section>

            <section
              aria-label="레어 과자 칸"
              className="mt-[30px] rounded-[20px] border border-yellow-300 px-7 pt-7 pb-[23px]"
            >
              <h2 className="text-heading">레어 과자 칸 ({rare.length}종)</h2>
              <ul className="mt-[18px] flex gap-5">
                {rare.map((snack) => (
                  <li key={snack.snackId}>
                    <RareCard snack={snack} />
                  </li>
                ))}
              </ul>
            </section>
          </main>
        </div>
      </StoreBackground>
    </>
  )
}

function Progress({ collected, total }: { collected: number; total: number }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-caption">
        모은 과자 {collected} / {total}
      </span>
      <div
        role="progressbar"
        aria-label="모은 과자"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={collected}
        className="h-3 w-[280px] rounded-full bg-primary-100"
      >
        <div
          className="h-3 min-w-3 rounded-full bg-primary-500"
          style={{ width: `${total ? (collected / total) * 100 : 0}%` }}
        />
      </div>
    </div>
  )
}

function NormalCard({ snack }: { snack: SnackBookItem }) {
  if (!snack.collected) {
    return (
      <div
        aria-label="아직 모으지 못한 과자"
        className="flex h-[124px] w-[120px] items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-neutral-100 text-title-m text-neutral-600"
      >
        ?
      </div>
    )
  }
  return (
    <div className="flex h-[124px] w-[120px] flex-col items-center rounded-xl border-2 border-primary-300 bg-white px-2 pt-2">
      <CompositePhoto
        src={snack.resultImageUrl}
        alt=""
        className="h-20 w-[84px] rounded-lg"
      />
      <span className="mt-1.5 max-w-full truncate text-caption">{snack.name}</span>
    </div>
  )
}

function RareCard({ snack }: { snack: SnackBookItem }) {
  if (!snack.collected) {
    return (
      <div
        aria-label="아직 모으지 못한 과자"
        className="flex h-[124px] w-[98px] items-center justify-center rounded-xl border border-dashed border-yellow-300 bg-yellow-100 text-title-m text-neutral-600"
      >
        ?
      </div>
    )
  }
  return (
    <div className="flex h-[124px] w-[98px] flex-col items-center rounded-xl border-2 border-gold bg-white px-1.5 pt-2">
      <CompositePhoto src={snack.resultImageUrl} alt="" className="h-[82px] w-[84px] rounded-lg" />
      <span className="mt-1.5 max-w-full truncate text-caption">{snack.name}</span>
    </div>
  )
}
