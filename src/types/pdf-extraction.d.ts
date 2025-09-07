declare module 'pdf-extraction' {
  interface PDFExtractionResult {
    text: string;
    [key: string]: unknown;
  }

  function pdfExtraction(buffer: Buffer): Promise<PDFExtractionResult>;
  export = pdfExtraction;
}
