import { Link } from "react-router";
import Button from "../Button";
import CompositePhoto from "../CompositePhoto";
import Mascot from "../Mascot";
import goldCrown from "../../assets/crown/gold.svg";
import type { TopPostState } from "../../hooks/useTopPost";
import Reveal from "./Reveal";

// TODO: 1위 게시물이 없을 때 쓸 예시 이미지가 아직 없다. 에셋이 들어오면 import해서 아래에 넣는다.
//       그전에는 마스코트가 있는 빈 칸을 보여 준다.
const EXAMPLE_IMAGE_SRC: string | undefined = undefined;

interface PopularSectionProps {
  top: TopPostState;
  onBrowseCommunity: () => void;
}

/** 4 1위 게시물 */
export default function PopularSection({
  top,
  onBrowseCommunity,
}: PopularSectionProps) {
  const title = "짜잔 1위 게시물!";

  return (
    <section
      aria-labelledby="onboarding-popular-title"
      className="bg-primary-100"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-12 px-5 py-16 sm:px-10 xl:flex-row xl:px-16 min-[1440px]:p-[120px]">
        <div className="flex w-full flex-col gap-10 break-keep xl:max-w-[315px]">
          <Reveal className="flex flex-col gap-5">
            <h2
              id="onboarding-popular-title"
              className="text-[32px] leading-10 [overflow-wrap:anywhere] text-neutral-900 sm:text-display"
            >
              {title}
            </h2>
            <p className="text-body text-neutral-700">
              커뮤니티에서 좋아요를 가장 많이 받은 과자상이에요. 내 과자상도
              올리고 좋아요를 받아 보세요.
            </p>
          </Reveal>
          {/* 피그마의 ‘Secondary’ 라벨이지만 칠(#4C9E55)·흰 글자는 기존 Button의 primary와 같다. */}
          <Reveal variant="tag" delay={140}>
            <Button
              onClick={onBrowseCommunity}
              className="w-[260px] max-w-full !rounded-2xl"
            >
              커뮤니티 구경하기
            </Button>
          </Reveal>
        </div>

        {/* 텍스트 → 버튼 → 카드 순으로 아래에서 위로 물결처럼 올라온다. */}
        <Reveal
          variant="wave"
          delay={260}
          className="w-full max-w-[620px] shrink-0"
        >
          <TopPostVisual top={top} />
        </Reveal>
      </div>
    </section>
  );
}

function TopPostVisual({ top }: { top: TopPostState }) {
  const frame =
    "relative aspect-[620/460] w-full max-w-[620px] shrink-0 overflow-hidden rounded-xl bg-neutral-200";

  if (top.status === "loading") {
    return (
      <div
        role="status"
        aria-label="1위 게시물을 불러오는 중"
        className={`${frame} animate-pulse bg-neutral-300 motion-reduce:animate-none`}
      />
    );
  }

  if (top.status === "empty") {
    return (
      <div
        className={`${frame} flex flex-col items-center justify-center gap-3`}
      >
        {EXAMPLE_IMAGE_SRC ? (
          <img
            src={EXAMPLE_IMAGE_SRC}
            alt="인기 과자상 예시"
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <Mascot pose="proud" size={160} />
            <p className="text-neutral-600">예시 이미지</p>
          </>
        )}
      </div>
    );
  }

  const { post } = top;
  return (
    <Link
      to={`/community/${post.postId}`}
      className={`${frame} block transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:shadow-lg focus-visible:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0`}
    >
      <CompositePhoto
        src={post.resultImageUrl}
        alt={`${post.writer.nickname} 님의 ${post.snack.name}상 합성 사진`}
        className="h-full w-full"
      />
      <img
        src={goldCrown}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 w-14"
      />
      <span className="absolute bottom-4 left-4 max-w-[calc(100%-32px)] truncate rounded-lg bg-neutral-900/70 px-3 py-1 text-body text-white">
        {post.snack.name}상
      </span>
    </Link>
  );
}
