import type { AiProvider, ProviderHealth, StructuredGenerationRequest } from "./contracts";

type OpenClawOptions = {
  baseUrl: string;
  serviceToken: string;
  model: string;
  fetch?: typeof fetch;
};

export class OpenClawProvider implements AiProvider {
  readonly route: string;
  private readonly request: typeof fetch;

  constructor(private readonly options: OpenClawOptions) {
    this.route = `openclaw:${options.model}`;
    this.request = options.fetch ?? fetch;
  }

  async generateStructured(request: StructuredGenerationRequest): Promise<unknown> {
    const response = await this.request(`${this.options.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.options.serviceToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: this.options.model,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Compose only from supplied facts and approved units. Return the requested JSON shape.",
          },
          { role: "user", content: JSON.stringify(request) },
        ],
      }),
    });
    if (!response.ok) throw new Error(`OpenClaw request failed with status ${response.status}`);
    const envelope: unknown = await response.json();
    const content = readContent(envelope);
    return JSON.parse(content) as unknown;
  }

  async health(): Promise<ProviderHealth> {
    try {
      const response = await this.request(`${this.options.baseUrl}/health`, {
        headers: { authorization: `Bearer ${this.options.serviceToken}` },
      });
      return { available: response.ok, route: this.route };
    } catch {
      return { available: false, route: this.route };
    }
  }
}

function readContent(envelope: unknown): string {
  if (!isRecord(envelope) || !isUnknownArray(envelope.choices)) {
    throw new Error("OpenClaw returned an invalid response envelope");
  }
  const choice = envelope.choices[0];
  if (
    !isRecord(choice) ||
    !isRecord(choice.message) ||
    typeof choice.message.content !== "string"
  ) {
    throw new Error("OpenClaw response did not contain structured content");
  }
  return choice.message.content;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}
