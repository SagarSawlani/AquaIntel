import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { analyzeDatasets } from '@/ai/flows/ai-powered-correlation-analysis';

// Helper to read and sample a CSV file (first 20 rows)
async function sampleCsv(filePath: string, maxRows = 20): Promise<string> {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean);
    return lines.slice(0, maxRows + 1).join('\n'); // header + N rows
  } catch (e) {
    return '';
  }
}

export async function POST(req: NextRequest) {
  const { datasetIds } = await req.json();
  if (!Array.isArray(datasetIds) || datasetIds.length < 2) {
    return NextResponse.json({ error: 'Select at least two datasets.' }, { status: 400 });
  }

  // Read datasets.json for metadata
  const datasetsMetaPath = path.join(process.cwd(), 'public', 'datasets.json');
  const metaRaw = await fs.readFile(datasetsMetaPath, 'utf8');
  const meta = JSON.parse(metaRaw);

  // For each selected dataset, get file path and sample data
  const selected = meta.datasets.filter((d: any) => datasetIds.includes(d.id));
  const datasetDescriptions: string[] = [];
  for (const ds of selected) {
    const sample = await sampleCsv(ds.filePath, 20);
    datasetDescriptions.push(
      `${ds.title || ds.fileName} (type: ${ds.dataType}, region: ${ds.region}):\nSample:\n${sample}`
    );
  }

  // Call Gemini AI with real data samples (insights only, no charts)
  const aiResult: any = await analyzeDatasets({ datasetDescriptions });
  // Remove chartData/chartType if present, only return insights
  const response = { insights: aiResult.insights };
  return NextResponse.json(response);
}
