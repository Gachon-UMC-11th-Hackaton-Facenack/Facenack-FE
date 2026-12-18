import { Component, type ReactNode } from 'react'
import ExceptionPage from '../pages/ExceptionPage'

/** 화면을 그리다 오류가 나면 흰 화면 대신 오류 화면을 보여 준다. 주소가 바뀌면 다시 시도한다. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? <ExceptionPage variant="error" /> : this.props.children
  }
}
