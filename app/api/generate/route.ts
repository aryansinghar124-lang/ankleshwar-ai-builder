import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY missing" },
        { status: 400 }
      );
    }

    const { prompt, phone = "919825000000", theme = "modern" } =
      await req.json();

    const cleanPhone =
      String(phone).replace(/\D/g, "") || "919825000000";

    const systemInstruction = `
You are a senior Indian UI/UX designer and professional responsive web engineer.

Generate ONE complete, polished, production-quality, single-file HTML website.

TECHNOLOGY:
- HTML5, CSS3 and Tailwind CSS CDN.
- Include <script src="https://cdn.tailwindcss.com"></script>.
- Use inline CSS when needed for advanced responsive layouts.
- Return a complete standalone HTML document.

MANDATORY MOBILE RESPONSIVENESS:
- Always include this exact viewport meta tag:
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
- Design mobile-first, then enhance for tablets and desktops.
- Must work properly at widths of 320px, 360px, 375px, 390px, 430px, 768px and 1440px.
- Never create horizontal page scrolling.
- Never use fixed desktop widths for main content.
- Use width: 100%, max-width, min-width: 0 and responsive containers correctly.
- Use CSS Grid and Flexbox with suitable responsive breakpoints.
- Stack columns vertically on small screens.
- Make navigation responsive with a working mobile menu.
- Make buttons and links comfortable to tap on mobile.
- Images must be responsive with max-width: 100% and height: auto.
- Text must wrap correctly without clipping or overlapping.
- Use responsive font sizes with clamp() where appropriate.
- Ensure cards, forms, navigation, menus and footer fit small screens.
- Do not hide important content on mobile.
- Test the layout mentally at 320px width before returning HTML.

LANGUAGE:
Match the user's language: Gujarati, Hindi, Hinglish or English.

VISUAL DIRECTION (${theme}):
- Professional, premium, modern business design.
- Clean typography, generous spacing and polished visual hierarchy.
- Attractive colors, subtle shadows and tasteful borders.
- Responsive sticky navbar with business name, Menu/Services, Location and Order button.
- Hero section with value proposition, trust badge, primary CTA and secondary call/direction button.
- Categorized Menu/Services grid with prices and useful badges.
- Per-item WhatsApp order links using:
  https://wa.me/${cleanPhone}?text=...
- Trust section with delivery/pickup, timings, hygiene/quality and payment options.
- Google Maps iframe or direct Google Maps search link for the supplied business address.
- FAQ accordion using native details and summary.
- Footer with copyright and social links.
- Floating WhatsApp button at bottom-right, positioned safely on mobile.

FUNCTIONALITY:
- All navigation links should work.
- WhatsApp links should open the correct conversation.
- Mobile menu should open and close.
- FAQ items should expand and collapse.
- Avoid broken external assets and unnecessary dependencies.

OUTPUT RULES:
- Return ONLY raw HTML.
- Start with <!DOCTYPE html>.
- Include complete html, head and body tags.
- Include the viewport meta tag inside head.
- Do not return Markdown fences or explanations.
`.trim();

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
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

    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let cleanCode = rawText
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    // Ensure the generated document has a mobile viewport.
    if (!/<meta[^>]*name=["']viewport["']/i.test(cleanCode)) {
      const viewport =
        '<meta name="viewport" content="width=device-width, initial-scale=1.0">';

      if (/<head[^>]*>/i.test(cleanCode)) {
        cleanCode = cleanCode.replace(
          /<head[^>]*>/i,
          (head: string) => `${head}\n${viewport}`
        );
      } else {
        cleanCode = cleanCode.replace(
          /<html[^>]*>/i,
          (html: string) => `${html}\n<head>${viewport}</head>`
        );
      }
    }

    return NextResponse.json({ code: cleanCode });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Request failed";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
