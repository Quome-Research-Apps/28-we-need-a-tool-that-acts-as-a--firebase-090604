'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting additional information or URLs needed for legal document generation based on the selected template.
 *
 * - templateAssistantTool - A function that takes a document template and returns suggestions for additional information or URLs.
 * - TemplateAssistantInput - The input type for the templateAssistantTool function.
 * - TemplateAssistantOutput - The return type for the templateAssistantTool function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TemplateAssistantInputSchema = z.object({
  templateName: z.string().describe('The name of the legal document template.'),
  clientName: z.string().describe('The name of the client for whom the document is being generated.'),
  documentContext: z.string().optional().describe('Any existing context about the document that has already been generated.'),
});
export type TemplateAssistantInput = z.infer<typeof TemplateAssistantInputSchema>;

const TemplateAssistantOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggestions for additional information or URLs needed for the document.'),
});
export type TemplateAssistantOutput = z.infer<typeof TemplateAssistantOutputSchema>;

export async function templateAssistantTool(input: TemplateAssistantInput): Promise<TemplateAssistantOutput> {
  return templateAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'templateAssistantPrompt',
  input: {schema: TemplateAssistantInputSchema},
  output: {schema: TemplateAssistantOutputSchema},
  prompt: `You are a legal document assistant. Your role is to suggest additional information or URLs that might be needed based on the legal document template and the client for which it is intended.

  Template Name: {{{templateName}}}
  Client Name: {{{clientName}}}
  Existing Document Context: {{{documentContext}}}

  Please provide a list of suggestions that would help to complete the legal document accurately and comprehensively. Focus on specific information or URLs that would enhance the document.

  Suggestions should be returned as an array of strings.
  `,
});

const templateAssistantFlow = ai.defineFlow(
  {
    name: 'templateAssistantFlow',
    inputSchema: TemplateAssistantInputSchema,
    outputSchema: TemplateAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
