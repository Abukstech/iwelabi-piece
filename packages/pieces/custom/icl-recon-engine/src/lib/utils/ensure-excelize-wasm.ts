import { copyFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

let prepared = false;

async function pathExists(filePath: string): Promise<boolean> {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function ensureExcelizeWasmPath(): Promise<void> {
  if (prepared) {
    return;
  }

  try {
    const enginePkgPath = require.resolve('@TechGen-Africa/icl-recon-engine/package.json');
    const engineRoot = path.dirname(enginePkgPath);

    const expectedDir = path.join(engineRoot, 'node_modules', 'excelize-wasm');
    const requiredFiles = [
      'package.json',
      'index.js',
      'main.cjs',
      'main.js',
      'excelize.wasm.gz',
    ];
    const hasAllRequiredFiles = (
      await Promise.all(
        requiredFiles.map((fileName) =>
          pathExists(path.join(expectedDir, fileName)),
        ),
      )
    ).every(Boolean);
    if (hasAllRequiredFiles) {
      prepared = true;
      return;
    }

    const excelizePkgPath = require.resolve('excelize-wasm/package.json');
    const excelizeRoot = path.dirname(excelizePkgPath);

    await mkdir(expectedDir, { recursive: true });
    for (const fileName of requiredFiles) {
      const sourceFilePath = path.join(excelizeRoot, fileName);
      if (!(await pathExists(sourceFilePath))) {
        throw new Error(`Required excelize file not found: ${sourceFilePath}`);
      }
      const destinationFilePath = path.join(expectedDir, fileName);
      await copyFile(sourceFilePath, destinationFilePath);
    }
    prepared = true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to prepare excelize wasm path: ${message}`);
  }
}
