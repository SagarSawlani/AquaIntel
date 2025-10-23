// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview AI-powered morphometric data extractor for otolith images.
 *
 * - analyzeOtolithMorphometrics - A function that handles the otolith image analysis process.
 * - AnalyzeOtolithMorphometricsInput - The input type for the analyzeOtolithMorphometrics function.
 * - AnalyzeOtolithMorphometricsOutput - The return type for the analyzeOtolithMorphometrics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeOtolithMorphometricsInputSchema = z.object({
  imageUrl: z
    .string()
    .describe(
      'The URL of the otolith image stored in S3, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'    ),
});
export type AnalyzeOtolithMorphometricsInput = z.infer<
  typeof AnalyzeOtolithMorphometricsInputSchema
>;

const AnalyzeOtolithMorphometricsOutputSchema = z.object({
  morphometricData: z
    .object({
      length: z.number().describe('The length of the otolith in millimeters.'),
      width: z.number().describe('The width of the otolith in millimeters.'),
      area: z.number().describe('The area of the otolith in square millimeters.'),
      perimeter: z
        .number()
        .describe('The perimeter of the otolith in millimeters.'),
    })
    .describe('Morphometric data extracted from the otolith image.'),
  speciesId: z.string().describe('The ID of the identified species.'),
});
export type AnalyzeOtolithMorphometricsOutput = z.infer<
  typeof AnalyzeOtolithMorphometricsOutputSchema
>;

export async function analyzeOtolithMorphometrics(
  input: AnalyzeOtolithMorphometricsInput
): Promise<AnalyzeOtolithMorphometricsOutput> {
  return analyzeOtolithMorphometricsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeOtolithMorphometricsPrompt',
  input: {schema: AnalyzeOtolithMorphometricsInputSchema},
  output: {schema: AnalyzeOtolithMorphometricsOutputSchema},
  prompt: `You are an expert in otolith analysis. You will analyze the provided otolith image and extract morphometric data.

  Analyze the otolith image at the following URL: {{media url=imageUrl}}.

  Extract the following morphometric data:
  - Length: The length of the otolith in millimeters.
  - Width: The width of the otolith in millimeters.
  - Area: The area of the otolith in square millimeters.
  - Perimeter: The perimeter of the otolith in millimeters.

  Identify the species of the otolith.
`,
});

const analyzeOtolithMorphometricsFlow = ai.defineFlow(
  {
    name: 'analyzeOtolithMorphometricsFlow',
    inputSchema: AnalyzeOtolithMorphometricsInputSchema,
    outputSchema: AnalyzeOtolithMorphometricsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
