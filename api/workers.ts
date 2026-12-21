// Vercel serverless function: worker status for the deployed site.
// The deployed web UI cannot run local subprocesses, so this reports the
// deploy-time worker availability honestly instead of faking a local worker.
export default function handler(_req: any, res: any): void {
  res.status(200).json({
    omega: { installed: false, note: "Local worker only; the desktop/local API runs Omega and Tirion." },
    tirion: { installed: false, note: "Local worker only; the desktop/local API runs Omega and Tirion." },
    provider: (process.env.MODEL_PROVIDER ?? "").trim() === "groq" ? "groq" : "none",
  });
}
