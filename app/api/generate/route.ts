import { NextResponse } from "next/server";

interface FirecrawlResponse {
  success: boolean;
  data?: { markdown?: string };
  error?: string;
}

interface OpenAIMessage {
  role: "system" | "user";
  content: string;
}

interface OpenAIChoice {
  message: { content: string };
}

interface OpenAIResponse {
  choices: OpenAIChoice[];
}

interface PlaybookSection {
  title: string;
  description: string;
  prompt: string;
}

interface GenerateResponse {
  businessSummary: string;
  sections: PlaybookSection[];
}

async function scrapeUrl(url: string): Promise<string> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) throw new Error("FIRECRAWL_API_KEY is not configured");

  const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ url, formats: ["markdown"] }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firecrawl API error (${res.status}): ${text}`);
  }

  const data: FirecrawlResponse = await res.json();
  if (!data.success || !data.data?.markdown) {
    throw new Error(data.error || "Failed to scrape website content");
  }

  // Truncate to ~8000 chars to stay within token limits
  return data.data.markdown.slice(0, 8000);
}

async function callOpenAI(messages: OpenAIMessage[]): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.7,
      max_tokens: 4000,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${text}`);
  }

  const data: OpenAIResponse = await res.json();
  return data.choices[0].message.content;
}

async function extractBusinessSummary(markdown: string): Promise<string> {
  return callOpenAI([
    {
      role: "system",
      content:
        "You extract concise business summaries from website content. Return a 2-3 paragraph summary covering: what the business does, who they serve, their key products/services, and their apparent size/stage. Be specific and factual based only on the content provided.",
    },
    {
      role: "user",
      content: `Extract a business summary from this website content:\n\n${markdown}`,
    },
  ]);
}

function buildSections(businessContext: string): PlaybookSection[] {
  return [
    {
      title: "Gap Mapping",
      description:
        "Identify every department a larger competitor would have and map AI replacements for each one.",
      prompt: `Here is a description of my business: ${businessContext}

List every department a larger competitor would have — marketing, HR, legal, finance, data, customer service, operations, and any specialized units relevant to this industry.

For each department, provide:
1. **What it would do** — specific responsibilities and deliverables for a business like mine
2. **Specific AI tools that can replace it** — name real tools with approximate monthly costs (e.g., Jasper for content at $49/mo, Zendesk AI for support at $55/mo)
3. **A step-by-step implementation plan** — how to set up and transition to the AI solution in 1-2 weeks

Format as a detailed, actionable breakdown I can start implementing today.`,
    },
    {
      title: "Time Protection",
      description:
        "Find the 2 activities where your personal involvement creates the most value. Delegate everything else to AI.",
      prompt: `Based on my business: ${businessContext}

Identify the 2 activities where my personal involvement as the founder/owner creates the most irreplaceable value. These should be things where my unique expertise, relationships, or judgment cannot be replicated by AI.

For everything else, create a comprehensive AI delegation plan:
- **Keep:** The 2 high-value activities with explanation of why they need me
- **Delegate:** Every other activity with the specific AI tool or workflow to handle it
- **Automate:** Recurring tasks that can run on autopilot with AI

For each delegated item, specify:
1. The exact AI tool or service to use
2. How to set it up (step by step)
3. How to monitor quality without doing the work myself
4. Estimated time savings per week`,
    },
    {
      title: "Speed Plays",
      description:
        "Identify 5 things a large competitor would take months to do that you could do in hours with AI.",
      prompt: `For my business: ${businessContext}

Identify 5 specific things that a large competitor in my industry would typically take months to accomplish (due to bureaucracy, hiring, coordination) that I could do in hours or days using AI tools.

For each speed play:
1. **What it is** — the specific project or initiative
2. **Why it takes big companies months** — the bottlenecks they face
3. **How I do it in hours** — exact AI tools and step-by-step process
4. **Expected impact** — what this achieves for my business
5. **Cost** — total cost of the AI tools needed

Focus on high-impact moves that create real competitive advantage, not just minor efficiencies.`,
    },
    {
      title: "Documentation & Systems",
      description:
        "Build a complete AI playbook with prompt libraries, quality criteria, and self-evaluating automation workflows.",
      prompt: `Create a complete AI operations playbook for my business: ${businessContext}

The playbook should include:

**1. Prompt Library** — For each AI-powered department identified, provide 3-5 ready-to-use prompts that I can paste directly into the relevant AI tool. Each prompt should be specific to my business context.

**2. Quality Evaluation Criteria** — For each department's AI output, define:
   - What "good" looks like (specific measurable standards)
   - Red flags that indicate the AI output needs human review
   - A simple scoring rubric (1-5 scale with descriptions)

**3. Automation Workflows** — Describe 3-5 end-to-end workflows that chain multiple AI tools together. For each:
   - Trigger event
   - Steps in the workflow
   - Tools used at each step
   - Expected output

**4. Self-Evaluation System** — A meta-prompt I can use weekly to have AI evaluate its own output quality across all departments, identify gaps, and suggest improvements.

Make everything specific to my business, not generic.`,
    },
  ];
}

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "Please provide a valid URL" },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url.startsWith("http") ? url : `https://${url}`);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`;

    // Step 1: Scrape the website
    const markdown = await scrapeUrl(normalizedUrl);

    // Step 2: Extract business summary
    const businessSummary = await extractBusinessSummary(markdown);

    // Step 3: Generate personalized prompt sections
    const sections = buildSections(businessSummary);

    const response: GenerateResponse = { businessSummary, sections };
    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";
    console.error("Generate API error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
