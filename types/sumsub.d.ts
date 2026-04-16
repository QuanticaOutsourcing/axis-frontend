declare module '@sumsub/websdk' {
  interface SumsubConfig {
    lang?: string
    theme?: 'light' | 'dark'
    email?: string
    phone?: string
    uiConf?: {
      customCss?: string
      customCssStr?: string
    }
  }

  interface SumsubOptions {
    addViewportTag?: boolean
    adaptIframeHeight?: boolean
    debug?: boolean
  }

  interface SumsubReviewResult {
    reviewAnswer: 'GREEN' | 'RED'
    reviewRejectType?: 'RETRY' | 'FINAL'
    rejectLabels?: string[]
    clientComment?: string
  }

  interface SumsubApplicantStatus {
    reviewStatus: 'init' | 'pending' | 'completed' | 'onHold'
    reviewResult?: SumsubReviewResult
  }

  interface SumsubStepPayload {
    idDocSetType: string
    isFinal: boolean
  }

  interface SumsubErrorPayload {
    code: string
    message: string
  }

  interface SumsubSDKBuilder {
    init(accessToken: string, accessTokenExpirationHandler?: () => Promise<string>): SumsubSDKBuilder
    withConf(config: SumsubConfig): SumsubSDKBuilder
    withOptions(options: SumsubOptions): SumsubSDKBuilder
    on(event: 'idCheck.onStepCompleted', handler: (payload: SumsubStepPayload) => void): SumsubSDKBuilder
    on(event: 'idCheck.onError', handler: (payload: SumsubErrorPayload) => void): SumsubSDKBuilder
    on(event: 'idCheck.applicantStatus', handler: (payload: SumsubApplicantStatus) => void): SumsubSDKBuilder
    on(event: 'idCheck.onActionSubmitted', handler: (payload: any) => void): SumsubSDKBuilder
    on(event: 'idCheck.moduleResultPresented', handler: (payload: any) => void): SumsubSDKBuilder
    on(event: string, handler: (payload: any) => void): SumsubSDKBuilder
    onMessage(handler: (type: string, payload: any) => void): SumsubSDKBuilder
    build(): SumsubSDKInstance
  }

  interface SumsubSDKInstance {
    launch(container: HTMLElement | string): void
    destroy(): void
  }

  const snsWebSdk: SumsubSDKBuilder
  export default snsWebSdk
}
