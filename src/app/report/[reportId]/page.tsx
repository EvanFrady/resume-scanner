import { notFound } from "next/navigation";
import { getReport } from "@/lib/reportStore";

type ReportPageProps = {
  params: Promise<{ reportId: string }>;
};

export default async function ReportPage({ params }: ReportPageProps) {
  const { reportId } = await params;

  const report = getReport(reportId);
  if (!report) notFound();

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Resume Report</h1>

      <div className="rounded border p-4">
        <div className="text-sm text-gray-600">Headline score</div>
        <div className="text-3xl font-bold">{report.headline_score}</div>
      </div>

      <div className="rounded border p-4">
        <div className="text-sm text-gray-600">First impression</div>
        <p className="mt-2">{report.first_impression}</p>
      </div>

      <div className="rounded border p-4">
        <div className="text-sm text-gray-600">Red flags</div>
        <ul className="mt-2 list-disc pl-5">
          {(report.red_flags ?? []).map((x: string, i: number) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>

      <div className="rounded border p-4">
        <div className="text-sm text-gray-600">Quick wins</div>
        <ul className="mt-2 list-disc pl-5">
          {(report.quick_wins ?? []).map((x: string, i: number) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>

      <div className="rounded border p-4">
        <div className="text-sm text-gray-600">Rewritten summary</div>
        <p className="mt-2 whitespace-pre-wrap">{report.rewritten_summary}</p>
      </div>
    </main>
  );
}
