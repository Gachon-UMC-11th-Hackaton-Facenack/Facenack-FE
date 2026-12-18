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
  children?: ReactNode;
}

export default function StoreBackground({
  variant = "short",
  imageOpacity,
  children,
}: StoreBackgroundProps) {
  const { image, minHeight } = VARIANTS[variant];

  if (imageOpacity !== undefined) {
    return (
      <div className="relative bg-white" style={{ minHeight }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-top bg-no-repeat"
          style={{
            backgroundImage: `url("${image}")`,
            backgroundSize: "max(100%, 1440px) auto",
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
        backgroundSize: "max(100%, 1440px) auto",
        minHeight,
      }}
    >
      {children}
    </div>
  );
}
