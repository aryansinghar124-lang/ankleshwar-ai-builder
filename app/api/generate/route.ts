import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 400 });
    }

    const { prompt, phone = "919825000000", theme = "modern" } = await req.json();

    const cleanPhone = String(phone).replace(/\D/g, "") || "919825000000";

    const systemInstruction = `
You are a senior Indian UI/UX designer and conversion-focused web engineer.
Generate ONE complete, single-file, mobile-first HTML landing page using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>).
Language: Match the user's language (Gujarati, Hindi, Hinglish, or English).
Visual Direction (${theme}):
- Clean typography, generous spacing, subtle glass/border cards, high-contrast CTAs.
- Responsive sticky navbar with business name, Menu/Services, Location, and Order button.
- Hero section with value proposition, rating/trust badge (e.g., 4.9★ local rating), primary CTA, and secondary call/direction button.
- Filterable or categorized Menu/Services grid with prices, badges (Bestseller, Pure Veg, Same-Day), and per-item WhatsApp order links using https://wa.me/${cleanPhone}?text=...
- Trust & proof strip: Delivery/pickup info, timings, hygiene/quality guarantee, payment options (UPI/Cash).
- Embedded Google Maps iframe or direct Google Maps search link for Ankleshwar/Gujarat address.
- Short FAQ accordion (using native <details><summary>) + footer with copyright and social links.
- Floating WhatsApp order button at bottom-right.
Rules:
- Use inline SVG icons or clean CSS shapes (no broken external icon links).
- Return ONLY raw HTML starting with <!DOCTYPE html>. No markdown fences.
`.trim();

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error?.message || JSON.stringify(data);
      return NextResponse.json(
        { error: `Google API Error (${res.status}): ${msg}` },
        { status: res.status }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const cleanCode = rawText
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    return NextResponse.json({ code: cleanCode });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
