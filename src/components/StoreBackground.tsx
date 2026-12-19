import type { ReactNode } from "react";
import plain from "../assets/background/plain.svg";
import storeLong from "../assets/background/store-long.svg";
import store from "../assets/background/store.svg";

const VARIANTS = {
  /** 바닥이 보이는 한 화면 높이 (820px) */
  short: { image: store, minHeight: 820 },
  /** 세로로 긴 목록 화면 (2100px) */
  long: { image: storeLong, minHeight: undefined },
  /** 진열대 없이 차양만 있는 배경 (1100px) */
  plain: { image: plain, minHeight: undefined },
};

interface StoreBackgroundProps {
  variant?: keyof typeof VARIANTS;
  /** 0~1. 주면 배경 그림만 이 투명도로 그리고 바탕은 흰색으로 둔다. */
  imageOpacity?: number;
  /** 화면 높이(헤더 80px 제외)를 채운다. 배경은 영역을 덮도록 커지고 넘치는 좌우는 잘린다. 카메라 화면용. */
  fillScreen?: boolean;
  children?: ReactNode;
}

export default function StoreBackground({
  variant = "short",
  imageOpacity,
  fillScreen = false,
  children,
}: StoreBackgroundProps) {
  const { image, minHeight: baseMinHeight } = VARIANTS[variant];
  const minHeight = fillScreen ? "max(820px, calc(100vh - 80px))" : baseMinHeight;
  // 시안 비율(1440×820)로 영역 높이를 덮으려면 필요한 가로 폭까지 키운다.
  const backgroundSize = fillScreen
    ? "max(100%, 1440px, calc((100vh - 80px) * 1440 / 820)) auto"
    : "max(100%, 1440px) auto";

  if (imageOpacity !== undefined) {
    return (
      <div className="relative bg-white" style={{ minHeight }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-top bg-no-repeat"
          style={{
            backgroundImage: `url("${image}")`,
            backgroundSize,
            opacity: imageOpacity,
          }}
        />
        <div className="relative">{children}</div>
      </div>
    );
  }

  return (
    <div
      className="bg-[#fafdf6] bg-top bg-no-repeat"
      style={{
        backgroundImage: `url("${image}")`,
        backgroundSize,
        minHeight,
      }}
    >
      {children}
    </div>
  );
}
