import stage1 from '../assets/bar/stage1.svg'
import AnalysisLoadingLayout, { type AnalysisLoadingLayoutProps } from '../components/AnalysisLoadingLayout'
import type { AnalysisStageConfig } from '../types/analysis'

const CONFIG: AnalysisStageConfig = {
  pose: 'peek',
  barSrc: stage1,
  bundleWidth: 274,
  title: '닮은 과자를 찾고 있어요',
  subtitle: '잠시만 기다려 주세요.',
}

/** 05 분석 중 · 과자 찾기. 요청과 라우팅은 AnalyzePage(useSnackAnalysis)가 맡는다. */
export default function AnalysisFindingSnackPage(props: Omit<AnalysisLoadingLayoutProps, 'config'>) {
  return <AnalysisLoadingLayout config={CONFIG} {...props} />
}
