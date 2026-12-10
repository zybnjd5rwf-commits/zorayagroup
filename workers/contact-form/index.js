const allowedOrigins = new Set(["https://zorayagroup.com", "https://www.zorayagroup.com"]);
const projectTypes = new Set(["Hotel", "Resort or leisure development", "Apartment building / residential development", "Palace or luxury residence", "Villa", "Office or workplace", "Other commercial project"]);
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]);

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!allowedOrigins.has(origin || "")) return reply({ success: false, error: "Request not allowed." }, 403);
    if (request.method !== "POST") return reply({ success: false, error: "Method not allowed." }, 405);
    if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) return reply({ success: false, error: "Invalid request format." }, 415);
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 12000) return reply({ success: false, error: "Request too large." }, 413);

    let data;
    try {
      data = await request.json();
    } catch {
      return reply({ success: false, error: "Invalid request." }, 400);
    }
    if (!data || typeof data !== "object" || Array.isArray(data) || JSON.stringify(data).length > 12000) return reply({ success: false, error: "Invalid request." }, 400);
    if (clean(data.website, 200)) return reply({ success: true }, 202);

    const fields = {
      name: clean(data.name, 120),
      company: clean(data.company, 160),
      email: clean(data.email, 254),
      projectType: clean(data.projectType, 100),
      location: clean(data.location, 160),
      quantity: clean(data.quantity, 120),
      timeline: clean(data.timeline, 120),
      requirements: clean(data.requirements, 3000)
    };
    if (!fields.name || !fields.email || !fields.projectType || !fields.location || !fields.requirements) return reply({ success: false, error: "Please complete all required fields." }, 422);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email)) return reply({ success: false, error: "Please enter a valid email address." }, 422);
    if (!projectTypes.has(fields.projectType)) return reply({ success: false, error: "Please select a project type." }, 422);

    const lines = [
      "New project enquiry from zorayagroup.com",
      "",
      "Name: " + fields.name,
      "Company: " + (fields.company || "Not provided"),
      "Email: " + fields.email,
      "Project type: " + fields.projectType,
      "Location: " + fields.location,
      "Approximate units / rooms: " + (fields.quantity || "Not provided"),
      "Target delivery: " + (fields.timeline || "Not provided"),
      "",
      "Requirements:",
      fields.requirements
    ];
    const htmlLines = lines.map((line) => line ? "<p>" + escapeHtml(line) + "</p>" : "<br>").join("");
    try {
      await env.EMAIL.send({
        to: "ben@zorayagroup.com",
        from: { email: "website@forms.zorayagroup.com", name: "ZORAYA Website Enquiry" },
        replyTo: { email: fields.email, name: fields.name },
        subject: "New website project enquiry: " + fields.projectType,
        text: lines.join("\n"),
        html: "<!doctype html><html><body>" + htmlLines + "</body></html>"
      });
      return reply({ success: true });
    } catch (error) {
      console.error("Website enquiry delivery failed", error && error.code ? error.code : "unknown");
      return reply({ success: false, error: "Email delivery is temporarily unavailable." }, 502);
    }
  }
};
