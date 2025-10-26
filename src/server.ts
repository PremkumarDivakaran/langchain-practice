import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { createChatModel, getModelInfo } from "./model.js";
import { buildQAChain } from "./chain.js";
import { loadDocumentToString } from "./loaders.js";
import { InvokeSchema, InvokeBody, InvokeResult, FileProcessingResult, MultiFileUploadResult } from "./types.js";
import path from "node:path";
import fs from "node:fs/promises";

const app = express();

// CORS configuration for React app
app.use(cors({
  origin: ['http://localhost:8000', 'http://127.0.0.1:8000'],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));

// Configure multer for file uploads (store in memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 10 // Maximum 10 files
  },
  fileFilter: (req, file, cb) => {
    // Accept common document types
    const allowedTypes = ['.pdf', '.docx', '.txt', '.csv'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not supported. Allowed types: ${allowedTypes.join(', ')}`));
    }
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  const modelInfo = getModelInfo();
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    model: modelInfo
  });
});

app.post("/search/document", async (req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    console.log(`\n[${requestId}] === NEW REQUEST RECEIVED ===`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log(`Request Body:`, JSON.stringify(req.body, null, 2));

    const parsed = InvokeSchema.parse(req.body as InvokeBody);
    
    console.log(`[${requestId}] Request validated successfully`);
    console.log(`Question: "${parsed.question}"`);
    console.log(`Document source: ${parsed.documentPath ? `File: ${parsed.documentPath}` : `Inline text (${parsed.documentText?.length || 0} chars)`}`);
    console.log(`Prompt type: ${parsed.promptType || 'default'}`);

    const document =
      parsed.documentText ??
      (await loadDocumentToString(parsed.documentPath as string));

    console.log(`[${requestId}] Document loaded: ${document.length} characters`);

    const modelInfo = getModelInfo();
    console.log(`[${requestId}] Using model: ${modelInfo.provider}/${modelInfo.model}`);

    const model = createChatModel();
    const chain = buildQAChain(model, parsed.promptType);

    console.log(`[${requestId}] Processing with QA chain...`);
    const startTime = Date.now();

    const output = await chain.invoke({
      document,
      question: parsed.question
    });

    const duration = Date.now() - startTime;
    console.log(`[${requestId}] Chain processing completed in ${duration}ms`);
    console.log(`[${requestId}] Output length: ${output.length} characters`);

    const result: InvokeResult = {
      output,
      model: modelInfo.model,
      provider: modelInfo.provider,
      promptType: parsed.promptType || "default"
    };

    console.log(`📤 [${requestId}] Sending response to client`);
    console.log(`====================================\n`);

    res.json(result);
  } catch (err: any) {
    console.error(`\n[${requestId}] === REQUEST ERROR ===`);
    console.error(`Error:`, err.message ?? String(err));
    console.error(`Stack:`, err.stack);
    console.error(`====================================\n`);

    res.status(400).json({ error: err.message ?? String(err) });
  }
});

// New API endpoint for multiple file uploads via form data
app.post("/search/documents", upload.array('documents'), async (req, res) => {
  const requestId = `upload_req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    console.log(`\n[${requestId}] === NEW MULTI-FILE UPLOAD REQUEST ===`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    
    const files = req.files as Express.Multer.File[];
    const question = req.body.question;

    // Validation
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      throw new Error("Question is required and must be a non-empty string");
    }

    if (!files || files.length === 0) {
      throw new Error("At least one document file is required");
    }

    console.log(`[${requestId}] Form data validated successfully`);
    console.log(`Question: "${question}"`);
    console.log(`Files uploaded: ${files.length}`);
    files.forEach((file, i) => {
      console.log(`  ${i + 1}. ${file.originalname} (${file.size} bytes, ${file.mimetype})`);
    });

    const startTime = Date.now();
    const filesProcessed: FileProcessingResult[] = [];
    
    // Process each uploaded file
    console.log(`[${requestId}] Processing ${files.length} uploaded files...`);
    
    for (const file of files) {
      try {
        console.log(`[${requestId}] Processing file: ${file.originalname}`);
        
        // Save file temporarily to disk for processing
        const tempDir = process.env.TEMP_DIR || './temp';
        
        // Ensure temp directory exists
        try {
          await fs.mkdir(tempDir, { recursive: true });
        } catch (err) {
          // Directory might already exist
        }
        
        const tempFilePath = path.join(tempDir, `${requestId}_${file.originalname}`);
        await fs.writeFile(tempFilePath, file.buffer);
        
        try {
          const content = await loadDocumentToString(tempFilePath);
          const fileType = path.extname(file.originalname).toLowerCase();
          
          filesProcessed.push({
            filename: tempFilePath,
            originalName: file.originalname,
            content,
            success: true,
            fileType,
            size: file.size
          });
          
          console.log(`[${requestId}] ✓ Successfully processed: ${file.originalname} (${content.length} chars)`);
        } finally {
          // Clean up temp file
          try {
            await fs.unlink(tempFilePath);
          } catch (cleanupError) {
            console.warn(`[${requestId}] Failed to cleanup temp file: ${tempFilePath}`);
          }
        }
        
      } catch (error) {
        console.log(`[${requestId}] ✗ Failed to process: ${file.originalname} - ${error}`);
        filesProcessed.push({
          filename: '',
          originalName: file.originalname,
          content: "",
          success: false,
          error: error instanceof Error ? error.message : String(error),
          fileType: path.extname(file.originalname).toLowerCase(),
          size: file.size
        });
      }
    }

    const successfulFiles = filesProcessed.filter(f => f.success);
    console.log(`[${requestId}] File processing complete: ${successfulFiles.length}/${files.length} successful`);

    if (successfulFiles.length === 0) {
      throw new Error("No files were successfully processed");
    }

    // Combine documents using "separate" strategy (best for multi-file search)
    // This clearly delineates each document for better context understanding
    const combinedDocument = successfulFiles
      .map(file => `=== DOCUMENT: ${file.originalName} ===\n${file.content}\n`)
      .join("\n" + "=".repeat(60) + "\n\n");

    console.log(`[${requestId}] Combined document: ${combinedDocument.length} characters`);

    const modelInfo = getModelInfo();
    console.log(`[${requestId}] Using model: ${modelInfo.provider}/${modelInfo.model}`);

    const model = createChatModel();
    // Use "concise" prompt type for direct, exact answers (best for specific questions)
    const chain = buildQAChain(model, "concise");

    console.log(`[${requestId}] Processing with QA chain (concise prompt)...`);
    const chainStartTime = Date.now();

    const output = await chain.invoke({
      document: combinedDocument,
      question: question
    });

    const chainDuration = Date.now() - chainStartTime;
    const totalDuration = Date.now() - startTime;
    
    console.log(`[${requestId}] Chain processing completed in ${chainDuration}ms`);
    console.log(`[${requestId}] Total processing time: ${totalDuration}ms`);
    console.log(`[${requestId}] Output length: ${output.length} characters`);

    const result: MultiFileUploadResult = {
      output,
      model: modelInfo.model,
      provider: modelInfo.provider,
      promptType: "concise", // Hardcoded for direct, exact answers
      filesProcessed,
      totalFiles: files.length,
      successfulFiles: successfulFiles.length,
      processingTimeMs: totalDuration
    };

    console.log(`📤 [${requestId}] Sending multi-file upload response to client`);
    console.log(`====================================\n`);

    res.json(result);
  } catch (err: any) {
    console.error(`\n[${requestId}] === MULTI-FILE UPLOAD ERROR ===`);
    console.error(`Error:`, err.message ?? String(err));
    console.error(`Stack:`, err.stack);
    console.error(`====================================\n`);

    res.status(400).json({ error: err.message ?? String(err) });
  }
});

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? "localhost";
const serverUrl = process.env.SERVER_URL ?? `http://${host}:${port}`;

app.listen(port, () => {
  const modelInfo = getModelInfo();
  console.log(`QA Bot API listening on ${serverUrl}`);
  console.log(`Provider: ${modelInfo.provider}`);
  console.log(`Model: ${modelInfo.model}`);
  console.log(`Temperature: ${modelInfo.temperature}`);
});
