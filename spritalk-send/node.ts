/**
 * SpriTalk Send Node
 *
 * Sends messages to SpriTalk via POST /api/batch.
 * Simple and straightforward — just text in, SpriTalk out.
 */

import { BaseNode, type NodeContext } from "@aituber-flow/sdk";

const DEFAULT_TIMEOUT_MS = 10_000;

export default class SpriTalkSendNode extends BaseNode {
  private url = "http://127.0.0.1:51234";
  private characterId = 1;
  private emotionId = 0;
  private voiceId = 0;
  private isInterrupt = false;
  private timeout = DEFAULT_TIMEOUT_MS;

  async setup(
    config: Record<string, any>,
    context: NodeContext,
  ): Promise<void> {
    this.url = (config.url ?? "http://127.0.0.1:51234").replace(/\/+$/, "");
    this.characterId = Number(config.characterId ?? 1);
    this.emotionId = Number(config.emotionId ?? 0);
    this.voiceId = Number(config.voiceId ?? 0);
    this.isInterrupt = config.isInterrupt ?? false;
    this.timeout = Number(config.timeout ?? DEFAULT_TIMEOUT_MS);

    await context.log(
      `SpriTalk Send: ${this.url} (char:${this.characterId} emo:${this.emotionId || "-"} voice:${this.voiceId || "-"})`,
    );
  }

  async execute(
    inputs: Record<string, any>,
    context: NodeContext,
  ): Promise<Record<string, any>> {
    const message = String(inputs.message ?? "");

    if (!message) {
      await context.log("No message provided", "warning");
      return { response: null, status: 0 };
    }

    const msg: Record<string, any> = {
      characterId: this.characterId,
      message,
    };
    if (this.emotionId) msg.emotionId = this.emotionId;
    if (this.voiceId) msg.voiceId = this.voiceId;

    const payload = {
      messages: [msg],
      isInterrupt: this.isInterrupt,
    };

    try {
      const response = await fetch(`${this.url}/api/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(this.timeout),
      });

      const status = response.status;
      let data: any;
      try {
        data = await response.json();
      } catch {
        data = await response.text();
      }

      if (status === 200) {
        await context.log(`Sent ${message.length} chars to SpriTalk`);
      } else {
        await context.log(`SpriTalk status ${status}`, "warning");
      }

      return { response: data, status };
    } catch (e) {
      await context.log(`SpriTalk failed: ${String(e)}`, "error");
      return { response: null, status: 0 };
    }
  }

  async teardown(): Promise<void> {}
}
