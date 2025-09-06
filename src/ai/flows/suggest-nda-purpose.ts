'use server';

/**
 * @fileOverview Suggests common NDA purposes based on a short description.
 *
 * - suggestNdaPurpose - A function that suggests NDA purposes.
 * - SuggestNdaPurposeInput - The input type for the suggestNdaPurpose function.
 * - SuggestNdaPurposeOutput - The return type for the suggestNdaPurpose function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNdaPurposeInputSchema = z.object({
  description: z
    .string()
    .describe('A short description of the context for the NDA.'),
});
export type SuggestNdaPurposeInput = z.infer<typeof SuggestNdaPurposeInputSchema>;

const SuggestNdaPurposeOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of suggested purposes for the NDA.'),
});
export type SuggestNdaPurposeOutput = z.infer<typeof SuggestNdaPurposeOutputSchema>;

export async function suggestNdaPurpose(input: SuggestNdaPurposeInput): Promise<SuggestNdaPurposeOutput> {
  return suggestNdaPurposeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNdaPurposePrompt',
  input: {schema: SuggestNdaPurposeInputSchema},
  output: {schema: SuggestNdaPurposeOutputSchema},
  prompt: `Given the following description, suggest three common purposes for a Non-Disclosure Agreement (NDA):

Description: {{{description}}}

Respond with a JSON array of strings.`,
});

const suggestNdaPurposeFlow = ai.defineFlow(
  {
    name: 'suggestNdaPurposeFlow',
    inputSchema: SuggestNdaPurposeInputSchema,
    outputSchema: SuggestNdaPurposeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
