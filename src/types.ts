import { z } from "zod";

export const InvokeSchema = z.object({
  question: z.string().min(1),
  documentPath: z.string().optional(),
  documentText: z.string().optional(),
  promptType: z.enum(["default", "detailed", "concise", "technical"]).optional()
}).refine(v => !!(v.documentPath || v.documentText), {
  message: "Provide either documentPath or documentText"
});

export type InvokeBody = z.infer<typeof InvokeSchema>;

export type InvokeResult = {
  output: string;
  model: string;
  provider: string;
  promptType: string;
};

// Types for form data multi-file upload API
export type FileProcessingResult = {
  filename: string;
  originalName: string;
  content: string;
  success: boolean;
  error?: string;
  fileType: string;
  size: number;
};

export type MultiFileUploadResult = {
  output: string;
  model: string;
  provider: string;
  promptType: string;
  filesProcessed: FileProcessingResult[];
  totalFiles: number;
  successfulFiles: number;
  processingTimeMs: number;
};
