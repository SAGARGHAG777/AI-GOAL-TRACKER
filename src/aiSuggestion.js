/**
 * aiSuggestion.js — FINAL (OpenRouter + Deadline Planning AI)
 */

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export async function getAISuggestion(
  goalTitle,
  totalSteps,
  completedSteps,
  remainingSteps,
  daysLeft
) {
  // 🧠 Smart planning prompt (NO motivation)
  const prompt = `You are a productivity planner.

Goal: "${goalTitle}"
Total steps: ${totalSteps}
Completed: ${completedSteps}
Remaining: ${remainingSteps}
Days left: ${daysLeft}

Give a precise execution plan.

Rules:
- Do NOT give motivation
- Do NOT give general advice
- Only give actionable plan
- MUST include numbers (steps per day or per week)
- Keep response short (1–2 lines)

Example:
"You should complete 3 steps per day to finish before the deadline."`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`,
        "HTTP-Referer": "http://localhost:5173", // required by OpenRouter
        "X-Title": "AI Goal Tracker"
      },
      body: JSON.stringify({
        model: "anthropic/claude-3-haiku",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 100
      })
    });

    const data = await response.json();

    // 🔴 Handle API errors
    if (!response.ok) {
      console.error("API ERROR:", data);
      throw new Error(data?.error?.message || "Failed to fetch AI suggestion");
    }

    // ✅ Return clean AI text
    return data.choices[0].message.content.trim();

  } catch (error) {
    console.error("AI ERROR:", error);

    return "⚠️ Unable to generate plan. Please check API key or connection.";
  }
}