# IECS company alignment

The source is the text in three client-provided images supplied in the chat: the business card/specialties sheet, the 20-item key-services sheet, and the About Us sheet. Their colours, layout, typography and imagery are not branding references. The current QA design, self-hosted fonts, orange accents, responsive layouts and five-page structure are preserved. A new illustrative press-machine/tooling scene replaces the robot-led machinery thumbnail; the homepage uses the existing SPM/control-cabinet scene. The new generated master is `/workspace/generated_images/exec-68eeeb4e-44a1-4629-ba79-28e3a8db351c.png`, exported as `assets/generated/machines.webp` for web delivery.

## Business identity and contact

- Industrial Engineering Control Services (IECS), based in Bhosari, Pune.
- Contact: Prasad Bhole, +91 9527380281, iecs.control@gmail.com.
- S. No. 121, Sadguru Nagar, Kate Estate, Bhosari, Pune, Maharashtra - 411039.
- GSTIN: 27FQBPB1436F1ZB, transcribed from the business card.
- Founder: an electrical engineer with 10+ years of manufacturing, maintenance and engineering experience, supported by the About Us sheet. This is founder experience, not a claim about the company's age.
- Maps searches the supplied address. No coordinates or opening hours are invented.

## Service mapping

| Published group | Client-documented scope |
| --- | --- |
| Automation & controls | Low-cost/industrial automation, PLC, control software, manufacturing process development, assembly engineering controls, Poka-Yoke |
| Machines & tooling | SPM/custom machine design and complete building, press machines, mechanical tools, assembly tools, fixtures/checking fixtures, prototyping/sample development |
| Testing & traceability | Testing setups, end-of-line machine development, process-parameter/data traceability, barcode scanning |
| Electrical & fluid systems | Process/electrical control panels, LT/HT panel design, control-panel wiring, industrial DB wiring, electrical cabling, hydraulic/pneumatic control design, pneumatic pipelines |
| Production & material handling | Assembly lines/conveyors, ergonomic solutions, machinery safety interlocks/guarding, storage racks/bins/special trolleys, material handling, fabrication/engineering works |
| Installation & plant support | Installation/commissioning, annual plant maintenance, machine/manufacturing setup relocation, lifting hoist/jib crane installation and commissioning |

The unclear business-card phrase “Maintenance of Filed Work” is not reinterpreted as a separate specialist service. The two other sheets explicitly support annual plant maintenance and installation/commissioning, which are published.

## Equipment and editorial decisions

The Products page lists individual equipment and systems from the client’s specialties, key-services and About Us sheets, grouped under six headings on one page. The two vision-testing units use the original IECS product images recovered from the repository, and the mobile heated tank uses the new client reference. Reference-based illustrations use the current IECS logo where branding is visible. Service-only activities such as installation, maintenance and fabrication are available on the Services page. The earlier 34-item reference list is not treated as client catalogue data.

SCADA, robotic integration, retrofitting, genuine spare parts and detailed preventive-maintenance contract promises are excluded because the supplied text does not establish them. No project history, customer endorsements, company age, delivery guarantee or response-time promise is added. Retired drafts, source code and reference assets have been removed; the current publishing inputs live in `config/` and `scripts/build.mjs`.

## Validation

Run `node scripts/build.mjs`, `node scripts/check.mjs`, and `node scripts/browser-check.mjs` against the local server. Static checks cover five pages, relative links/assets/anchors, client contact actions and map query, published equipment data, service count, unsupported claims and absence of retired site assets. Browser checks cover all pages at 320, 390, 768 and 1440 pixels, all six equipment filters/dialogs, dialog focus restoration, service accordions, mobile menu, contact paths and reduced motion. Browser reports and screenshots are saved in ignored `artifacts/`.

GitHub Pages can serve the static site from the publishing branch root. The current release is synchronised across the repository branches.
