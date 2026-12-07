# Safa Pools & Landscape

A server-rendered English website, private staff workspace and interactive courtyard for Doha. The release uses Vinext, Cloudflare Workers, D1 and R2. All images and 3D assets ship locally. The original logo appears in full on white. Architectural images are illustrative concepts. The genuine office clip or still is awaiting delivery.

## Run and migrate

Use Node 24. Install locked dependencies with npm ci. The build command is npm run build. Set up DB and BUCKET as declared in .openai/hosting.json. The hosted platform applies the SQL files in drizzle/ before deployment. For a fresh local environment, build first and apply the SQL migration:

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_funny_nitro.sql

Start the built application with npm start. Local auth requires a trusted identity gateway or the starter development identity integration. Never expose a server that trusts client-supplied identity headers directly to the public internet.

## Owner walkthrough

1. Open /admin on the owner-private deployment and sign in with ChatGPT. Select Activate owner account. The bootstrap requires the SAFA_BOOTSTRAP setting and an empty staff table. Remove this environment setting once the owner is established, before modifying audience access.
2. In People & integrations, use **Load two demonstration enquiries** to populate DEMO-CARE and DEMO-STUDIO. The seed operation can be repeated. Test addresses use example.invalid and fixture events are excluded from delivery.
3. A staff member who has access to the site can visit /admin to see their authenticated account ID. The owner adds it in People & integrations and selects editor or sales. Keep a second trusted owner for recovery. If all owners lose access, an authorised hosting operator must recover the correct verified account ID and replace the staff binding in D1 with a recorded administrative change.
4. On the homepage, choose pool care, recurring maintenance and a frequency. Fill in the remaining fields and consent. Save the returned reference and find it in the inbox. Claim it, record a note, close and reopen. Confirm a visit by recording the agreed details after speaking to the visitor.
5. In the 3D studio, compare two surfaces and three viewpoints. Try static views, attach the design, edit it or remove it without losing the rest of the brief. Sales can reopen the submitted snapshot and inspect it in 3D.
6. Edit a phone, change the mobile hero, reorder the desktop slide keys or hide a section under Website content. Save, then open Preview. In Studio, change a finish label and preview the draft. Publish via Release history. Restoring a prior version creates a new release. Retained leads preserve their submitted labels and camera references.
7. Pages supports creating and duplicating typed templates. Settings & collections supports content, navigation, SEO, approved media, forms and carousel schedules. Its advanced fields use structured JSON. Use Text, Image and Call to action blocks. Publishing an editorial image requires usage approval and an owner release. Use the published-media path for image references. Site photos are stored under a separate private prefix.
8. Review the retention period under People & integrations. The initial review interval is 365 days. Review old records manually and use the reference-confirmed delete action to remove the lead, activity, notification and private photos. An owner can export selected inbox records as CSV.

## Data and integration points

The submission transaction creates the enquiry, immutable design selection, activity and a LeadCreated.v1 outbox event. The retry key is unique. Uploaded files are stored privately, validated by signature and size, and cleaned up on failed writes. Records use UTC, staff screens display Asia/Qatar. Contact and site IDs remain stable. The office visitor address is independent of the licensed premises at Apartment 5, Floor 1, Building 11, Street 744, Zone 53.

src/delivery.js defines an asynchronous adapter interface with deliver(event). Consume event.id as a provider deduplication key. An absent adapter leaves events queued. A failed delivery marks the event Retry. Connect a provider, schedule the consumer and configure approved credentials in the host secret store before using outbound email. Production and test credentials must be separate. Verified WhatsApp/social destinations can be added after approval. Real notifications, analytics, payments and campaigns are disabled.

CRM can consume LeadCreated.v1 and enrich enquiry, contact and site records after qualification. A future QuoteAccepted event can create project milestones and recurring work orders. MilestoneApproved can create a QAR invoice draft. InvoiceIssued can feed reconciliation following approval. These event names are reserved. An inbound provider integration needs signature verification, replay protection and event-ID deduplication. No live webhook or billing endpoint ships with this release.

## Back up and restore

For a local full-state backup, stop the application and copy the entire .wrangler/state directory, including D1 and R2. Restore the directory to a fresh checkout at the same commit, start the application and open the two demo references and their attachments. Never commit the state directory. On the host, export the D1 database and copy the associated R2 objects through the authorised operator account into restricted backup storage. Retain the exact source/asset revision and matching storage snapshot. Restore both stores together in an isolated environment before routing traffic. Keep deletion and backup expiry policies aligned.

## Verification

Run node scripts/rehearse.mjs from the project root with a writable TMPDIR. It instantiates SQLite, applies migrations and tests the actual request handler with owner/editor/sales fixtures. It exercises the public pages, recurring care, duplicate retry, saved design, private upload permissions and deletion, failed/disabled notifications, claim/close/reopen, content editing and release/rollback, and recovery of the two requests from a copied database. Fixture storage is isolated from production.

The procedural courtyard contains 6,750 triangles. public/viewer.js is about 14.5 kB before compression and needs no GLB download. Twelve pre-rendered WebP views share the geometry and material definitions. Regenerate them with node scripts/render-courtyard.mjs (requires ImageMagick). LCP ≤2.5 s, CLS ≤0.1 and production p75 INP ≤200 ms are targets. Managed browser preview relay was unavailable during implementation, so five-width device interaction, zoom, screen-reader behaviour, WebGL device compatibility and field performance await verification. Production backups, email credentials and the genuine office media also require owner inputs.
