export const githubService = {
  async getBuildStatus(branch: string) {
    return {
      branch,
      buildId: 8172,
      status: "failed"
    }
  },

  async getFailedTests(buildId: number) {
    return {
      buildId,
      file: "CheckoutSummary.test.tsx",
      expected: 90,
      received: 100
    }
  }
}