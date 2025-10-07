
import OpenAI from 'openai'

const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined

export type LlmResult =
  | { ok: true; text: string; model?: string; tokens?: number }
  | { ok: false; error: string }

export async function runChat({ model, system, prompt }: { model: string; system?: string; prompt: string }): Promise<LlmResult> {
  if (!apiKey) {
    const text = `MOCK(AI): model=${model}\nSystem: ${system || '(none)'}\nPrompt Preview:\n${prompt.slice(0, 400)}`
    return { ok: true, text, model: 'mock', tokens: Math.ceil(text.length / 4) }
  }
  try {
    const client = new OpenAI({ apiKey })
    const res = await client.chat.completions.create({
      model,
      messages: [
        ...(system ? [{ role: 'system', content: system as string }] : []),
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
    })
    const choice = res.choices[0]
    const text = choice?.message?.content || ''
    const tokens = (res.usage?.total_tokens as number | undefined) ?? undefined
    return { ok: true, text, model: res.model, tokens }
  } catch (e: any) {
    return { ok: false, error: String(e?.message || e) }
  }
}
