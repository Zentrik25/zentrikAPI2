# Zentrik Solutions — Molly Agent Configuration

Full setup reference. Run each API call in order: **1 → Agent → 2 → Knowledge entries**.

---

## Prerequisites

```
BASE_URL   = https://your-api.com/api/v1
TOKEN      = <your JWT access token>
WORKSPACE  = <your workspace_id UUID>
AGENT_ID   = <your agent UUID — get it from GET /agents>
```

---

## 1. Configure the Agent

```
PATCH {BASE_URL}/agents/{AGENT_ID}?workspace_id={WORKSPACE}
Authorization: Bearer {TOKEN}
Content-Type: application/json
```

```json
{
  "name": "Molly",
  "business_name": "Zentrik Solutions",
  "business_description": "Zentrik Solutions offers an official WhatsApp channel advertising package. We post your advert once a day across 7 high-traffic Zimbabwean WhatsApp channels covering news, jobs, food, and more. Pricing is $10 per day or $40 per week. Clients must send their advert content first before making payment.",
  "tone": "Friendly, professional, and straight to the point. Warm but efficient — like a trusted marketing assistant.",
  "response_style": "friendly",

  "fallback_message": "I want to make sure I give you the right information. Let me connect you with a member of the Zentrik Solutions team who can help.",
  "handoff_message": "Let me get a human from our team to assist you right away. Please hold on.",

  "escalation_keywords": [
    "human", "agent", "person", "speak to someone", "manager",
    "urgent", "complaint", "refund", "wrong", "not posted", "help"
  ],

  "allowed_topics": [
    "advertising", "advert", "package", "pricing", "channels", "posting",
    "payment", "EcoCash", "how it works", "submit advert", "weekly", "daily"
  ],

  "blocked_topics": [
    "politics", "personal advice", "medical advice", "unrelated businesses"
  ],

  "business_hours_start": "08:00:00",
  "business_hours_end": "17:00:00",
  "business_hours_timezone": "Africa/Harare",

  "provider": "openai",
  "model": "gpt-4o-mini",
  "temperature": 0.3,
  "max_tokens": 1024,

  "auto_reply_enabled": true,
  "status": "active"
}
```

---

## 2. Knowledge Base Entries

```
POST {BASE_URL}/knowledge
Authorization: Bearer {TOKEN}
Content-Type: application/json
```

---

### Entry 1 — About the Advertising Package

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "service",
  "title": "Official Advertising Package",
  "content": "Zentrik Solutions offers an official WhatsApp channel advertising package. We post your advert once per day across a list of high-traffic Zimbabwean WhatsApp channels. This is a paid advertising service — your advert reaches thousands of active Zimbabwean WhatsApp users daily across channels covering news, jobs, food, and more.\n\nIMPORTANT: Clients must send their advert content to us FIRST before making any payment. Do not pay before submitting your advert."
}
```

---

### Entry 2 — Pricing

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "pricing",
  "title": "Advertising Pricing",
  "content": "Our advertising rates are:\n\n- $10 per day — your advert is posted once daily across all channels\n- $40 per week — your advert is posted once daily for 7 consecutive days\n\nWeekly bookings save you $30 compared to paying daily. Payment is accepted after you have submitted your advert content. We accept EcoCash and other local payment methods."
}
```

---

### Entry 3 — How It Works (Process)

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "faq",
  "title": "How to Book an Advert",
  "content": "Booking an advert with Zentrik Solutions is simple:\n\n1. Send your advert content to us on WhatsApp (text, image, or both)\n2. We confirm receipt and review your advert\n3. You choose your package: $10/day or $40/week\n4. Make payment after confirmation\n5. We post your advert across all our channels starting the next available slot\n\nIMPORTANT: Always send your advert BEFORE making payment. We do not accept payment before seeing the advert content."
}
```

---

### Entry 4 — Channel List

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "service",
  "title": "WhatsApp Channels We Post On",
  "content": "Your advert is posted on all 7 of our Zimbabwean WhatsApp channels:\n\n1. Zim Daily News\n2. Zim Job Vacancies & Opportunities\n3. Zim Job Vacancies\n4. All Food Recipes | ZW\n5. Cooking & Baking Tips\n6. Cooking & Baking Recipes | ZW\n7. Zim News 24/7\n\nThese channels cover news, employment, and food niches — giving your advert broad reach across different Zimbabwean audiences. All channels are active and updated daily."
}
```

---

### Entry 5 — Payment Policy

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "policy",
  "title": "Payment Rules and Policy",
  "content": "Zentrik Solutions payment policy:\n\n- ALWAYS send your advert content FIRST before making payment\n- We do not accept payment before reviewing and confirming your advert\n- Once your advert is confirmed, we will give you payment details\n- We accept EcoCash and other Zimbabwean mobile money platforms\n- Once payment is confirmed, your advert will be scheduled for posting\n- No refunds after posting has begun\n\nThis process protects both parties — you know exactly what you are paying for before sending any money."
}
```

---

### Entry 6 — FAQs

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "faq",
  "title": "Frequently Asked Questions",
  "content": "Q: How many people will see my advert?\nA: Your advert goes to all 7 of our channels which collectively reach thousands of active Zimbabwean WhatsApp followers.\n\nQ: Can I choose which channels to post on?\nA: Our package posts across all 7 channels. We do not offer single-channel posting at this time.\n\nQ: What types of adverts do you accept?\nA: We accept text adverts, image adverts, and combination text-and-image adverts. Content must be appropriate and legal.\n\nQ: Can I post every day?\nA: Yes — you can book daily ($10/day) or weekly ($40/week). For ongoing advertising, the weekly package is better value.\n\nQ: When will my advert be posted?\nA: After payment is confirmed, your advert is scheduled for the next available posting slot — usually the same day or the following morning.\n\nQ: Do you post on weekends?\nA: Yes, we post 7 days a week including weekends.\n\nQ: What if I want to cancel before posting?\nA: Contact us before your advert goes live and we will arrange a refund. No refunds after posting."
}
```

---

### Entry 7 — What Makes a Good Advert

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "general",
  "title": "Tips for a Good Advert",
  "content": "To get the best results from your Zentrik Solutions advert:\n\n- Keep it short and clear — WhatsApp readers scroll fast\n- Include your contact details (phone number or WhatsApp)\n- Add a clear call to action: 'Call now', 'WhatsApp us', 'Visit our shop'\n- Use an eye-catching image if possible\n- Include your price if you are selling a product\n- Avoid excessive use of capital letters or emoji\n\nWe post your advert exactly as you send it, so make sure it is ready before submitting."
}
```

---

### Entry 8 — Contact & Support

```json
{
  "workspace_id": "{WORKSPACE}",
  "knowledge_type": "contact",
  "title": "Contact Zentrik Solutions",
  "content": "To place an advert with Zentrik Solutions:\n\n1. Send your advert content directly to this WhatsApp number\n2. Our team will review and confirm\n3. You will receive payment instructions after confirmation\n\nFor questions or support, reply to this chat. If Molly cannot help, type 'human' and a team member will assist you.\n\nBusiness hours: Monday–Friday, 8:00 AM – 5:00 PM Zimbabwe time (CAT). We respond to messages outside hours as soon as possible."
}
```

---

## Field Reference

### Agent fields

| Field | Type | Your Value | Notes |
|---|---|---|---|
| `name` | string | `Molly` | Agent persona name |
| `business_name` | string | `Zentrik Solutions` | Your company name |
| `business_description` | string | *(above)* | What you do |
| `tone` | string | Friendly, professional | Voice/personality |
| `response_style` | enum | `friendly` | `friendly` `professional` `casual` `formal` `concise` |
| `fallback_message` | string | *(above)* | When Molly can't answer |
| `handoff_message` | string | *(above)* | When escalating to human |
| `escalation_keywords` | string[] | *(above)* | Trigger human handoff |
| `allowed_topics` | string[] | *(above)* | What Molly discusses |
| `blocked_topics` | string[] | *(above)* | What Molly refuses |
| `business_hours_start` | `HH:MM:SS` | `08:00:00` | Zimbabwe time |
| `business_hours_end` | `HH:MM:SS` | `17:00:00` | Zimbabwe time |
| `business_hours_timezone` | string | `Africa/Harare` | CAT — UTC+2 |
| `provider` | enum | `openai` | `openai` `anthropic` `deepseek` |
| `model` | string | `gpt-4o-mini` | Fast and cheap |
| `temperature` | float 0–1 | `0.3` | Low = consistent replies |
| `max_tokens` | int | `1024` | Max reply length |
| `auto_reply_enabled` | bool | `true` | Auto-reply on |
| `status` | enum | `active` | `active` or `disabled` |

### Knowledge entry fields

| Field | Type | Options |
|---|---|---|
| `workspace_id` | UUID | Your workspace ID |
| `title` | string | Short label, max 255 chars |
| `content` | string | The actual knowledge text |
| `knowledge_type` | enum | `faq` `policy` `service` `pricing` `hours` `contact` `general` |

---

## Summary — What Molly Will Handle

| Customer asks | Molly answers from |
|---|---|
| "How much does an advert cost?" | Entry 2 — Pricing |
| "How do I book?" | Entry 3 — How it works |
| "Which channels will my advert go on?" | Entry 4 — Channel list |
| "Do I pay first?" | Entry 5 — Payment policy |
| "Can you post an image?" | Entry 6 — FAQs |
| "When will my advert go live?" | Entry 6 — FAQs |
| "I want to speak to someone" | Escalation → human handoff |
