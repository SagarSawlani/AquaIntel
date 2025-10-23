"use server";

import { ai } from "@/ai/genkit";
import { z } from "genkit";

const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]).describe("Message author role"),
  content: z.string().describe("Plain text message content"),
});

const ChatInputSchema = z.object({
  messages: z
    .array(ChatMessageSchema)
    .min(1)
    .describe("Full message history including the latest user message"),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  reply: z.string().describe("Assistant reply text"),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatPrompt = ai.definePrompt({
  name: "geminiChatPrompt",
  input: { schema: ChatInputSchema },
  output: { schema: ChatOutputSchema },
  prompt:
    `System behavior (follow strictly):\n` +
    `- You are Aqua, a friendly but expert marine data assistant.\n` +
    `- PRIORITIZE any system messages as authoritative context.\n` +
    `- Be detailed, accurate, and actionable. Provide thorough explanations with step-by-step reasoning, examples, and where helpful short calculations.\n` +
    `- Use clear structure with short headings and bullet points for readability.\n` +
    `- If context (dataset/species/eDNA) is provided, tailor the answer to it.\n` +
    `- If information is missing or ambiguous, ask ONE clarifying question after giving your best provisional answer.\n` +
    `- If you don't know, say so—do not fabricate.\n\n` +
    `Conversation so far (role: message):\n` +
    `{{#each messages}}- {{role}}: {{{content}}}\n{{/each}}\n\n` +
    `Task: Provide the best next assistant reply given the conversation and system context.\n` +
    `Return ONLY a JSON object of the form {"reply":"<your answer>"}. Do not include any other text.`,
});

const chatFlow = ai.defineFlow(
  {
    name: "geminiChatFlow",
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    const { output } = await chatPrompt(input);
    return output!;
  }
);
