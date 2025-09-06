'use server';

/**
 * @fileOverview Legal document generation flow.
 *
 * - generateLegalDocument - A function that generates a legal document.
 * - GenerateLegalDocumentInput - The input type for the generateLegalDocument function.
 * - GenerateLegalDocumentOutput - The return type for the generateLegalDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLegalDocumentInputSchema = z.object({
  templateName: z.string().describe('The name of the legal document template to use (e.g., NDA, Contract).'),
  clientName: z.string().describe('The name of the client for whom the document is being generated.'),
  additionalContext: z.string().optional().describe('Any additional context or information to include in the document.'),
  savedDocumentData: z.record(z.any()).optional().describe('Any relevant data from previously saved documents.'),
});
export type GenerateLegalDocumentInput = z.infer<typeof GenerateLegalDocumentInputSchema>;

const GenerateLegalDocumentOutputSchema = z.object({
  documentText: z.string().describe('The generated legal document text.'),
});
export type GenerateLegalDocumentOutput = z.infer<typeof GenerateLegalDocumentOutputSchema>;

export async function generateLegalDocument(input: GenerateLegalDocumentInput): Promise<GenerateLegalDocumentOutput> {
  return generateLegalDocumentFlow(input);
}

const templateAssistant = ai.defineTool({
  name: 'templateAssistant',
  description: 'Decides what additional saved info or external urls the document requires.',
  inputSchema: z.object({
    templateName: z.string().describe('The name of the legal document template to use (e.g., NDA, Contract).'),
    clientName: z.string().describe('The name of the client for whom the document is being generated.'),
  }),
  outputSchema: z.object({
    additionalRequirements: z.string().describe('A list of additional requirements from saved documents or external urls'),
  }),
}, async (input) => {
  return {additionalRequirements: `This is a dummy implementation.  You asked for template ${input.templateName} for client ${input.clientName}`};
});

const generateLegalDocumentPrompt = ai.definePrompt({
  name: 'generateLegalDocumentPrompt',
  input: {schema: GenerateLegalDocumentInputSchema},
  output: {schema: GenerateLegalDocumentOutputSchema},
  tools: [templateAssistant],
  prompt: `You are a legal document generation assistant. You will generate a legal document based on the provided template, client information, and any additional context.

  Template Name: {{{templateName}}}
  Client Name: {{{clientName}}}
  Additional Context: {{{additionalContext}}}
  Saved Document Data: {{{savedDocumentData}}}

  Use the templateAssistant tool to determine if any additional information from saved documents or external URLs is required.

  Please generate the legal document:
  `,
});

const generateLegalDocumentFlow = ai.defineFlow(
  {
    name: 'generateLegalDocumentFlow',
    inputSchema: GenerateLegalDocumentInputSchema,
    outputSchema: GenerateLegalDocumentOutputSchema,
  },
  async input => {
    const {output} = await generateLegalDocumentPrompt(input);
    return output!;
  }
);
