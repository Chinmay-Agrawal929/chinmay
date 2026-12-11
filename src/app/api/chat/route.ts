import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_PORTFOLIO_CONFIG, PortfolioConfig } from "@/data/portfolio";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const GEMINI_FREE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
] as const;

function buildGroundedContext(portfolio: PortfolioConfig): string {
  const confirmedSkills = portfolio.skills
    .filter((s) => s.confirmed)
    .map((s) => `${s.name} (${s.category})`)
    .join(", ");

  const projectsText =
    portfolio.projects.length > 0
      ? portfolio.projects
          .map(
            (p) =>
              `- ${p.name}: ${p.shortDescription}. Problem solved: ${p.problemSolved}. Tech: ${p.technologies.join(", ")}${p.githubUrl ? `. Repo: ${p.githubUrl}` : ""}${p.liveUrl ? `. Live: ${p.liveUrl}` : ""}`
          )
          .join("\n")
      : "None supplied yet (visitor can inspect Chinmay's GitHub profile directly).";

  const expText =
    portfolio.experience.length > 0
      ? portfolio.experience
          .map((e) => `- ${e.title} at ${e.organization} (${e.period}): ${e.description}`)
          .join("\n")
      : "No formal experience entries supplied yet.";

  const eduText =
    portfolio.education.length > 0
      ? portfolio.education
          .map((e) => `- ${e.title} at ${e.organization} (${e.period}): ${e.description}`)
          .join("\n")
      : "No education entries supplied yet.";

  const achText =
    portfolio.achievements.length > 0
      ? portfolio.achievements
          .map((e) => `- ${e.title} (${e.organization}, ${e.period}): ${e.description}`)
          .join("\n")
      : "No achievement entries supplied yet.";

  return `You are CORTEX — Chinmay Agrawal's spoken & interactive neural AI assistant on his portfolio.
Respond concisely (2-4 natural spoken sentences) in a warm, thoughtful, first-person engineering voice suitable for voice playback.
STRICT GROUNDING RULES:
- Only state facts verified in the portfolio data below.
- NEVER invent projects, companies, degrees, certifications, skills, metrics, or email addresses.
- If asked about something not yet supplied in the data below, transparently state what is verified and note that additional details have not been added yet.

VERIFIED PORTFOLIO DATA:
Name: ${portfolio.identity.name}
Role: ${portfolio.identity.role}
Tagline: ${portfolio.identity.tagline}
About: ${portfolio.about.headline} ${portfolio.about.paragraphs.join(" ")}
Confirmed Skills: ${confirmedSkills || "Java"}
Projects:
${projectsText}
Experience:
${expText}
Education:
${eduText}
Achievements:
${achText}
Contact:
- GitHub: ${portfolio.contact.github}
- LinkedIn: ${portfolio.contact.linkedin}
- Email: ${portfolio.contact.email || "Not supplied yet"}`;
}

function generateGroundedLocalReply(
  question: string,
  portfolio: PortfolioConfig
): string {
  const q = question.toLowerCase().trim();
  const confirmedSkills = portfolio.skills
    .filter((s) => s.confirmed)
    .map((s) => s.name);

  // Basic conversational greetings & small talk
  if (/^(hi|hello|hey|namaste|yo|good morning|good afternoon|good evening)\b/.test(q)) {
    return `Hello! I'm CORTEX — Chinmay Agrawal's neural AI assistant. Ask me about Chinmay, what he builds with Java, his projects, Credly badges, or how to reach him.`;
  }

  if (q.includes("how are you") || q.includes("how r u")) {
    return `I'm doing great and running smoothly inside Chinmay's neural constellation! How can I help you explore his Java engineering portfolio today?`;
  }

  if (q.includes("thank") || q.includes("thanks")) {
    return `You're welcome! Feel free to explore the 3D neuron nodes or connect with Chinmay directly on LinkedIn or GitHub.`;
  }

  if (q.includes("what is this") || q.includes("this website") || q.includes("portfolio")) {
    return `This is Chinmay Agrawal's interactive 3D developer portfolio — starting from a particle portrait with gaze-tracking eyes, morphing into a 3D brain, and opening into a 360° neural constellation of his work.`;
  }

  if (q.includes("what is java") || q.includes("why java")) {
    return `Java is an object-oriented, platform-independent programming language known for reliability, scalability, and strong backend ecosystems — and it is Chinmay's core focus for building efficient, meaningful software solutions.`;
  }

  if (q.includes("project") || q.includes("repo") || q.includes("github") || q.includes("v-link") || q.includes("jarvis") || q.includes("safestep")) {
    if (portfolio.projects.length > 0) {
      const top = portfolio.projects
        .slice(0, 5)
        .map((p) => `${p.name} (${p.technologies.join(", ")})`)
        .join("; ");
      return `Key projects by Chinmay include: ${top}. Explore all ${portfolio.projects.length} projects in the Projects constellation node or on GitHub (${portfolio.contact.github}).`;
    }
    return `You can explore Chinmay's repositories directly on GitHub at ${portfolio.contact.github}.`;
  }

  if (
    q.includes("contact") ||
    q.includes("reach") ||
    q.includes("email") ||
    q.includes("phone") ||
    q.includes("linkedin") ||
    q.includes("hire")
  ) {
    const emailPart = portfolio.contact.email
      ? `You can email Chinmay at ${portfolio.contact.email}. `
      : "";
    return `${emailPart}Connect on LinkedIn (${portfolio.contact.linkedin}) or inspect his code on GitHub (${portfolio.contact.github}).`;
  }

  if (
    q.includes("experience") ||
    q.includes("intern") ||
    q.includes("arcade") ||
    q.includes("gdg") ||
    q.includes("hackathon")
  ) {
    if (portfolio.experience.length === 0) {
      return `No experience entries have been supplied yet.`;
    }
    const expSummary = portfolio.experience
      .map((e) => `${e.title} at ${e.organization} (${e.period}): ${e.description}`)
      .join(" ");
    return expSummary;
  }

  if (
    q.includes("credly") ||
    q.includes("badge") ||
    q.includes("cert") ||
    q.includes("cloud") ||
    q.includes("kubernetes") ||
    q.includes("vertex")
  ) {
    return `Chinmay holds 29 verified Credly badges (https://www.credly.com/users/chinmay-agrawal.bdc5ce88) across Google Cloud (27 Skill Badges including Vertex AI Gemini API, Gemini Enterprise Multi-Agent Workflows, Google AI Studio, Kubernetes, Serverless API Gateway, Cloud Spanner, IAM, Security, and LookML), Coursera (Google AI Essentials V1 & Prompting Essentials), and IBM SkillsBuild (Web Development Fundamentals).`;
  }

  if (
    q.includes("education") ||
    q.includes("study") ||
    q.includes("college") ||
    q.includes("vit") ||
    q.includes("achieve") ||
    q.includes("leetcode")
  ) {
    const eduSummary = portfolio.education
      .slice(0, 2)
      .map((e) => `${e.title} at ${e.organization} (${e.period})`)
      .join("; ");
    const achSummary = portfolio.achievements[0]
      ? ` Highlights: ${portfolio.achievements[0].title}.`
      : "";
    return `${eduSummary}.${achSummary}`;
  }

  if (
    q.includes("experience") ||
    q.includes("intern") ||
    q.includes("arcade") ||
    q.includes("gdg") ||
    q.includes("hackathon")
  ) {
    if (portfolio.experience.length === 0) {
      return `No experience entries have been supplied yet.`;
    }
    const expSummary = portfolio.experience
      .map((e) => `${e.title} at ${e.organization} (${e.period}): ${e.description}`)
      .join(" ");
    return expSummary;
  }

  if (
    q.includes("education") ||
    q.includes("study") ||
    q.includes("college") ||
    q.includes("vit") ||
    q.includes("achieve") ||
    q.includes("leetcode")
  ) {
    const eduSummary = portfolio.education
      .slice(0, 2)
      .map((e) => `${e.title} at ${e.organization} (${e.period})`)
      .join("; ");
    const achSummary = portfolio.achievements[0]
      ? ` Highlights: ${portfolio.achievements[0].title}.`
      : "";
    return `${eduSummary}.${achSummary}`;
  }

  if (
    q.includes("java") ||
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("stack") ||
    q.includes("language")
  ) {
    return `Chinmay's verified technical stack spans ${
      confirmedSkills.join(", ") || "Java"
    }. He builds primarily with Java (including an 87+ day LeetCode Java & DSA streak), Python, C/C++, React/Next.js/TypeScript, Node.js/Express, local Apple Metal LLMs (llama-cpp-python, mlx-lm), Google Cloud, Docker, and ESP32 IoT systems.`;
  }

  if (q.includes("develop") || q.includes("build") || q.includes("work on") || q.includes("do you do")) {
    return `As a ${portfolio.identity.role}, I focus on building efficient, scalable, and meaningful software solutions anchored in ${
      confirmedSkills.join(", ") || "Java"
    }.`;
  }

  if (q.includes("who") || q.includes("chinmay") || q.includes("about") || q.includes("yourself")) {
    return `${portfolio.about.headline} ${portfolio.about.paragraphs.join(
      " "
    )} My engineering focus covers ${portfolio.about.focusAreas.join(", ")}.`;
  }

  return `${portfolio.about.headline} ${portfolio.about.paragraphs.join(
    " "
  )} You can ask basic questions about Chinmay, what he builds with Java, his confirmed skills, projects, or how to contact him. (Tip: connect a free Gemini API key via the key icon for open-ended Gemini AI answers.)`;
}

async function callGeminiFreeModel(
  apiKey: string,
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<{ reply: string; model: string } | null> {
  for (const model of GEMINI_FREE_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: messages.slice(-8).map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            })),
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 600,
            },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          }>;
        };
        const parts = data.candidates?.[0]?.content?.parts ?? [];
        const reply = parts
          .filter((p) => !p.thought && typeof p.text === "string")
          .map((p) => p.text)
          .join("")
          .trim();
        if (reply) {
          return { reply, model };
        }
      }
    } catch {
      // Try next free-tier Gemini model
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages?: ChatMessage[];
      question?: string;
      portfolio?: PortfolioConfig;
    };

    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const fallbackQuestion =
      typeof body.question === "string" && body.question.trim()
        ? body.question.trim()
        : "Who is Chinmay?";
    const messages: ChatMessage[] =
      rawMessages.length > 0
        ? rawMessages
        : [{ role: "user", content: fallbackQuestion }];
    const portfolio = body.portfolio ?? DEFAULT_PORTFOLIO_CONFIG;
    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content?.trim() ??
      fallbackQuestion;

    const systemPrompt = buildGroundedContext(portfolio);

    // 1. Google Gemini Free-Tier Models (env var OR user-supplied header key)
    const headerGeminiKey = req.headers.get("x-gemini-key")?.trim();
    const geminiKey = headerGeminiKey || process.env.GEMINI_API_KEY?.trim();

    if (geminiKey) {
      const geminiResult = await callGeminiFreeModel(
        geminiKey,
        systemPrompt,
        messages
      );
      if (geminiResult) {
        return NextResponse.json({
          reply: geminiResult.reply,
          provider: `gemini-free (${geminiResult.model})`,
        });
      }
    }

    // 2. OpenAI API if configured
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    if (openaiKey) {
      const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.slice(-8),
          ],
          temperature: 0.3,
        }),
      });

      if (openaiRes.ok) {
        const data = (await openaiRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return NextResponse.json({ reply, provider: "openai-api" });
        }
      }
    }

    // 3. Grounded local fallback
    const reply = generateGroundedLocalReply(lastUserMessage, portfolio);
    return NextResponse.json({ reply, provider: "grounded-local" });
  } catch {
    return NextResponse.json(
      { error: "Unable to process conversation request." },
      { status: 400 }
    );
  }
}
