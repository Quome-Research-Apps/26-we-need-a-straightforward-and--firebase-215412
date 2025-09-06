'use server';

/**
 * @fileOverview Generates a Non-Disclosure Agreement (NDA) from user input.
 *
 * - generateNda - A function that generates the NDA.
 * - GenerateNdaInput - The input type for the generateNda function.
 * - GenerateNdaOutput - The return type for the generateNda function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNdaInputSchema = z.object({
  disclosingParty: z
    .string()
    .describe('The name of the party disclosing confidential information.'),
  receivingParty: z
    .string()
    .describe('The name of the party receiving confidential information.'),
  purpose: z.string().describe('The purpose of the non-disclosure agreement.'),
});
export type GenerateNdaInput = z.infer<typeof GenerateNdaInputSchema>;

const GenerateNdaOutputSchema = z.object({
  ndaText: z.string().describe('The generated NDA text.'),
});
export type GenerateNdaOutput = z.infer<typeof GenerateNdaOutputSchema>;

export async function generateNda(input: GenerateNdaInput): Promise<GenerateNdaOutput> {
  return generateNdaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNdaPrompt',
  input: {schema: GenerateNdaInputSchema},
  output: {schema: GenerateNdaOutputSchema},
  prompt: `You are a legal expert specializing in NDAs. Generate a basic Non-Disclosure Agreement (NDA) using the information provided below.  The NDA should clearly state the parties involved, the purpose of the agreement, and standard confidentiality clauses.

Disclosing Party: {{{disclosingParty}}}
Receiving Party: {{{receivingParty}}}
Purpose: {{{purpose}}}

Ensure the generated NDA is professional, reliable, and easy to understand.`,
});

const generateNdaFlow = ai.defineFlow(
  {
    name: 'generateNdaFlow',
    inputSchema: GenerateNdaInputSchema,
    outputSchema: GenerateNdaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
