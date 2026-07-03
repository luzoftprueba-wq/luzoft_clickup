# Luzoft ClickUp 86dzgxx75 SuiteScript Exercises

This SDF project contains User Event Script exercises for Customer and Sales Order automation.

## Implemented scenarios

1. **Scenario 4: Assign Default Sales Rep on Customer Creation**
   - Script: `custscript_luz_customer_defaults_ue`
   - Deployment: `custdeploy_luz_customer_defaults_ue`
   - Trigger: Customer `beforeSubmit` on create only
   - Behavior: If `salesrep` is empty, the script assigns the employee configured in script parameter `custscript_luz_default_sales_rep`.

2. **Scenario 5: Automatically Generate a Customer Code**
   - Script: `custscript_luz_customer_defaults_ue`
   - Deployment: `custdeploy_luz_customer_defaults_ue`
   - Trigger: Customer `beforeSubmit` on create only
   - Behavior: If the configured Customer Code field is empty, the script uses the first three alphanumeric characters from the customer name and the next available numeric suffix, such as `JOH001`, `JOH002`.
   - Field parameter: `custscript_luz_customer_code_field`; defaults to `custentity_customer_code`.

3. **Scenario 6: Log Deleted Sales Orders**
   - Script: `custscript_luz_so_delete_log_ue`
   - Deployment: `custdeploy_luz_so_delete_log_ue`
   - Trigger: Sales Order `afterSubmit` on delete only
   - Behavior: Logs Sales Order internal ID, transaction ID, customer name, and total amount at Audit level.

## NetSuite Sandbox testing instructions

1. Deploy this SDF project to a NetSuite Sandbox account only.
2. Confirm the Customer Code custom field exists, or update `custscript_luz_customer_code_field` on `custscript_luz_customer_defaults_ue` to the correct Customer field ID.
3. Set `custscript_luz_default_sales_rep` on `custdeploy_luz_customer_defaults_ue` to the desired default employee.
4. Create a Customer named `John Smith` without a Sales Rep and without a Customer Code.
   - Expected: Sales Rep is populated with the configured default employee.
   - Expected: Customer Code is populated as `JOH001` if no existing `JOH###` customer codes exist.
5. Create another Customer named `John Doe` without a Sales Rep and without a Customer Code.
   - Expected: Customer Code is populated as `JOH002` when `JOH001` already exists.
6. Delete a Sales Order in Sandbox.
   - Expected: The script execution log for `LUZ Sales Order Delete Log UE` includes the Sales Order internal ID, transaction ID, Customer Name, and Total Amount.

## Assumptions and risks

- The Customer Code field is assumed to be `custentity_customer_code`; change the script parameter if the account uses a different field ID.
- The default Sales Rep is environment-specific and must be configured after deployment.
- Customer Code sequence generation searches existing matching Customer Codes at save time. Very high concurrency on similarly named customers could require a stronger uniqueness strategy.
