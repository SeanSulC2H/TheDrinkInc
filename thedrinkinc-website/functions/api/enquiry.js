// Cloudflare Pages Function: receives the enquiry form and emails it to you.
// Answers POST requests to /api/enquiry. Needs the variables listed in README.md.
// Enquiries go to info@thedrinkinc.ie unless RECIPIENT_EMAIL is set to something else.
//new commit

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });

const clean = (value, max) => (value || "").toString().trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  try {
    const form = await request.formData();

    // Spam traps: bots fill the hidden field and submit within seconds.
    // Pretend it worked and send nothing.
    const startedAt = parseInt(form.get("_timestamp"), 10);
    if (form.get("website") || (startedAt && Date.now() - startedAt < 3000)) {
      return json({ success: true });
    }

    const name = clean(form.get("name"), 200);
    const email = clean(form.get("email"), 320);
    const occasion = clean(form.get("occasion"), 100);
    const details = clean(form.get("details"), 10000);
    const eventDate = clean(form.get("eventdate"), 20);

    if (!name || !email || !occasion) {
      return json({ error: "Please fill in your name, email and occasion." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Please enter a valid email address." }, 400);
    }

    // Turnstile check (skipped until TURNSTILE_SECRET_KEY is set).
    if (env.TURNSTILE_SECRET_KEY) {
      const token = clean(form.get("cf-turnstile-response"), 4096);
      const check = token
        ? await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              secret: env.TURNSTILE_SECRET_KEY,
              response: token,
              remoteip: request.headers.get("CF-Connecting-IP") || undefined
            })
          })
            .then(r => r.json())
            .catch(() => null)
        : null;
      if (!check || !check.success) {
        return json({ error: "The spam check failed. Please reload the page and try again." }, 400);
      }
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.CF_EMAIL_TOKEN}`
        },
        body: JSON.stringify({
          from: { address: env.ENQUIRY_FROM_EMAIL, name: "The Drink Inc. website" },
          to: env.RECIPIENT_EMAIL || "info@thedrinkinc.ie",
          reply_to: email,
          subject: `The Drink Inc. enquiry: ${occasion}`,
          text: `Name: ${name}\nEmail: ${email}\nOccasion: ${occasion}\nEvent date: ${eventDate || "Not provided"}\n\nEvent details:\n${details || "Not provided"}`
        })
      }
    );

    // A bounce can still return success, so check the recipient was accepted.
    const data = await response.json().catch(() => null);
    const accepted = [...(data?.result?.delivered ?? []), ...(data?.result?.queued ?? [])];
    if (!response.ok || !data?.success || accepted.length === 0) {
      console.error("Email send failed:", response.status, JSON.stringify(data));
      return json({ error: "Sorry, we couldn't send your enquiry. Please try again shortly." }, 500);
    }

    return json({ success: true });
  } catch (err) {
    console.error("Enquiry error:", err);
    return json({ error: "Something went wrong. Please try again shortly." }, 500);
  }
}
