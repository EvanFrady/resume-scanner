import { execFile } from "child_process";
import { promisify } from "util";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

const execFileAsync = promisify(execFile);

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const id = crypto.randomUUID();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `pdf-${id}-`));
  const pdf = path.join(dir, "file.pdf");
  const txt = path.join(dir, "file.txt");

  try {
    await fs.writeFile(pdf, buffer);
    await execFileAsync("pdftotext", ["-layout", pdf, txt], { windowsHide: true });
    return await fs.readFile(txt, "utf8");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
