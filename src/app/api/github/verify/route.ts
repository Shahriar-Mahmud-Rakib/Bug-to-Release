import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const REPO_PATH_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function parseOwnerRepo(raw: string): string | null {
  const trimmed = raw.trim().replace(/\.git$/i, "").replace(/\/+$/, "");
  if (REPO_PATH_RE.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      return null;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      const candidate = `${parts[0]}/${parts[1]}`;
      return REPO_PATH_RE.test(candidate) ? candidate : null;
    }
  } catch {
    return null;
  }
  return null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`github-verify:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as { repoUrl?: string };
    const ownerRepo = parseOwnerRepo(body.repoUrl ?? "");

    if (!ownerRepo) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid public GitHub repository (e.g., username/shopkori-playwright or https://github.com/username/shopkori-playwright).",
        },
        { status: 400 }
      );
    }

    const res = await fetch(
      `https://api.github.com/repos/${ownerRepo}/actions/runs?per_page=5`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Bug-to-Release-QA-Verifier",
        },
        cache: "no-store",
      }
    );

    if (res.status === 404) {
      return NextResponse.json(
        {
          error:
            "Repository not found or is private. Make sure your GitHub repository is public.",
        },
        { status: 404 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `GitHub API returned HTTP ${res.status}. Please try again.` },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      workflow_runs?: Array<{
        id: number;
        name: string;
        status: string;
        conclusion: string | null;
        html_url: string;
        updated_at: string;
      }>;
    };

    const runs = data.workflow_runs || [];
    if (runs.length === 0) {
      return NextResponse.json(
        {
          verified: false,
          repo: ownerRepo,
          error:
            "No GitHub Actions workflow runs found yet. Push your Playwright workflow and wait for it to finish.",
        },
        { status: 200 }
      );
    }

    const passingRun =
      runs.find(
        (r) => r.status === "completed" && r.conclusion === "success"
      ) || null;

    if (!passingRun) {
      const latest = runs[0];
      return NextResponse.json({
        verified: false,
        repo: ownerRepo,
        workflowName: latest.name,
        conclusion: latest.conclusion || latest.status,
        htmlUrl: latest.html_url,
        error: `Latest workflow "${latest.name}" status is "${
          latest.conclusion || latest.status
        }". Push a passing Playwright run to earn the badge.`,
      });
    }

    return NextResponse.json({
      verified: true,
      repo: ownerRepo,
      workflowName: passingRun.name,
      conclusion: passingRun.conclusion,
      htmlUrl: passingRun.html_url,
      runAt: passingRun.updated_at,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to verify GitHub Actions run.",
      },
      { status: 500 }
    );
  }
}

