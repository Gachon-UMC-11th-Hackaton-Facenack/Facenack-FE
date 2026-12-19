import stage2 from '../assets/bar/stage2.svg'
import AnalysisLoadingLayout, { type AnalysisLoadingLayoutProps } from '../components/AnalysisLoadingLayout'
import type { AnalysisStageConfig } from '../types/analysis'

const CONFIG: AnalysisStageConfig = {
  pose: 'expect',
  barSrc: stage2,
  bundleWidth: 350,
  title: '얼굴과 과자를 합치는 중이에요',
  subtitle: '잠시만 기다려 주세요.',
}

/** 05 분석 중 · 사진 합성(F-05-01). 요청과 라우팅은 AnalyzePage(useSnackAnalysis)가 맡는다. */
export default function AnalysisCompositingPage(props: Omit<AnalysisLoadingLayoutProps, 'config'>) {
  return <AnalysisLoadingLayout config={CONFIG} {...props} />
}
