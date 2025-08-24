'use server';

/**
 * @fileOverview This file defines a Genkit flow to suggest optimal times for tasks based on user's historical scheduling habits.
 *
 * - suggestOptimalTime - A function that takes task details and user's past schedule as input and suggests the best time.
 * - SuggestOptimalTimeInput - The input type for the suggestOptimalTime function.
 * - SuggestOptimalTimeOutput - The return type for the suggestOptimalTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalTimeInputSchema = z.object({
  taskDescription: z.string().describe('Description of the task to be scheduled.'),
  durationMinutes: z.number().describe('Estimated duration of the task in minutes.'),
  pastSchedule: z.string().describe('User\u2019s past scheduling habits, as a JSON string.'),
});

export type SuggestOptimalTimeInput = z.infer<typeof SuggestOptimalTimeInputSchema>;

const SuggestOptimalTimeOutputSchema = z.object({
  suggestedTime: z.string().describe('Suggested start time for the task in ISO format (e.g., 2024-01-01T09:00:00).'),
  confidenceLevel: z.number().describe('A number between 0 and 1 indicating the confidence level of the suggestion.'),
  reasoning: z.string().describe('Explanation for why the suggested time is optimal.'),
});

export type SuggestOptimalTimeOutput = z.infer<typeof SuggestOptimalTimeOutputSchema>;

export async function suggestOptimalTime(input: SuggestOptimalTimeInput): Promise<SuggestOptimalTimeOutput> {
  return suggestOptimalTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalTimePrompt',
  input: {schema: SuggestOptimalTimeInputSchema},
  output: {schema: SuggestOptimalTimeOutputSchema},
  prompt: `You are an AI assistant specialized in scheduling and time management.

  Analyze the user's past scheduling habits and suggest the best time slot for the new task.

  Task Description: {{{taskDescription}}}
  Duration (minutes): {{{durationMinutes}}}
  Past Schedule (JSON): {{{pastSchedule}}}

  Consider the user's historical scheduling habits, task duration, and typical free time.
  Provide a suggested start time in ISO format, a confidence level (0-1), and reasoning for the suggestion.

  Output the suggested time, confidence level, and reasoning in the following JSON format:
  {{json suggestedTime, confidenceLevel, reasoning}}
`,
});

const suggestOptimalTimeFlow = ai.defineFlow(
  {
    name: 'suggestOptimalTimeFlow',
    inputSchema: SuggestOptimalTimeInputSchema,
    outputSchema: SuggestOptimalTimeOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error('Error in suggestOptimalTimeFlow:', error);
      throw new Error('Failed to suggest optimal time.');
    }
  }
);
