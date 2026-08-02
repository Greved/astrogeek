import type { AiProvider, ProviderHealth } from "./contracts";

export class FakeAiProvider implements AiProvider {
  readonly route = "fake:reading";
  calls = 0;

  constructor(private readonly result: unknown) {}

  async generateStructured(): Promise<unknown> {
    this.calls += 1;
    if (this.result instanceof Error) throw this.result;
    return Promise.resolve(this.result);
  }

  async health(): Promise<ProviderHealth> {
    return Promise.resolve({ available: !(this.result instanceof Error), route: this.route });
  }
}
