# Item Receipt Advanced PDF/HTML Setup

ClickUp task: `86e274ag0`

## What this delivers

This change adds an Advanced PDF/HTML template source file for NetSuite Item Receipt transactions. The template is intended to be uploaded to NetSuite as an Advanced PDF/HTML Template and assigned to the Item Receipt transaction form so the native **Print** action generates a PDF with transaction header details, item lines, optional expense lines, inventory detail text when available, and audit fields.

## Sandbox setup instructions

1. Upload or copy `FileCabinet/SuiteScripts/clickup_86e274ag0/item_receipt_advanced_pdf.html` into the NetSuite Sandbox File Cabinet.
2. In NetSuite Sandbox, go to **Customization > Forms > Advanced PDF/HTML Templates > New**.
3. Select the **Item Receipt** transaction type/template basis.
4. Switch to source/code editing mode and paste the contents of `item_receipt_advanced_pdf.html`.
5. Name the template `ClickUp 86e274ag0 - Item Receipt PDF` and save it.
6. Go to **Customization > Forms > Transaction Forms** and edit the Item Receipt form that should use this printout.
7. On the form's printing/template settings, assign `ClickUp 86e274ag0 - Item Receipt PDF` as the print template.
8. Save the form. Do not deploy or apply this change in production until it has been reviewed and approved.

## Sandbox testing instructions

1. Open an existing Item Receipt in Sandbox that has vendor, created-from transaction, location, and item lines.
2. Click **Print**.
3. Confirm the browser downloads or opens a PDF.
4. Confirm the PDF shows:
   - Company header and Item Receipt number/date.
   - Vendor, created-from transaction, posting period, memo, subsidiary, location, department, and class when populated.
   - All item lines with description, quantity, units, and line location.
   - Expense lines if the Item Receipt contains expense data.
   - Internal ID, external ID, created date, and last modified date.
5. Test at least one Item Receipt with inventory detail/serialized or lot-numbered items if those records are used in the account.

## Assumptions and risks

- The requirement says "trigger on print"; this implementation uses NetSuite's native transaction form print behavior instead of adding a Suitelet or User Event button.
- Field availability can vary by account features, transaction form, and role permissions. If a field renders blank, confirm the field is populated and exposed to Advanced PDF/HTML templates in the target account.
- Inventory detail formatting may need account-specific refinement because NetSuite can expose inventory detail differently depending on lot/serial/bin configuration.
