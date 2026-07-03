# ClickUp 86dzgxx75 SuiteScript Exercises

This SDF customization project contains User Event Script implementations for the ClickUp training task.

## Implemented scenarios

1. **Scenario 4 - Assign Default Sales Rep on Customer Creation**
   - Script: `FileCabinet/SuiteScripts/clickup_86dzgxx75/customer_default_rep_code_ue.js`
   - Trigger: `beforeSubmit` on Customer create.
   - Behavior: If `salesrep` is empty and `DEFAULT_SALES_REP_ID` has been configured, the script sets that employee as the Sales Rep before save.

2. **Scenario 5 - Automatically Generate a Customer Code**
   - Script: `FileCabinet/SuiteScripts/clickup_86dzgxx75/customer_default_rep_code_ue.js`
   - Trigger: `beforeSubmit` on Customer create.
   - Behavior: If `custentity_customer_code` is empty, the script builds a three-letter prefix from the customer name and assigns the next available numeric suffix, such as `JOH001` and `JOH002`.

3. **Scenario 6 - Log Deleted Sales Orders**
   - Script: `FileCabinet/SuiteScripts/clickup_86dzgxx75/sales_order_delete_log_ue.js`
   - Trigger: `afterSubmit` on Sales Order delete.
   - Behavior: Writes an audit log entry with Sales Order internal ID, transaction number, customer name, and total amount.

## Sandbox testing instructions

1. In a NetSuite Sandbox, create or identify an active employee who should be the default Sales Rep.
2. Replace `CHANGE_ME_DEFAULT_SALES_REP_INTERNAL_ID` in `customer_default_rep_code_ue.js` with that employee internal ID before deployment.
3. Validate the project with SuiteCloud CLI, for example `suitecloud project:validate`.
4. Deploy only to Sandbox with SuiteCloud CLI, for example `suitecloud project:deploy` against a Sandbox account.
5. Confirm Scenario 4 by creating a Customer without a Sales Rep and verifying the Sales Rep is populated after save.
6. Confirm Scenario 5 by creating `John Smith` and `John Doe`; verify generated Customer Codes are `JOH001` and `JOH002` when no existing `JOH` codes are present.
7. Confirm Scenario 6 by deleting a test Sales Order and reviewing the script execution audit log for Sales Order ID, Customer Name, and Total Amount.

## Assumptions and risks

- The default Sales Rep internal ID is account-specific and must be configured before Sandbox testing or deployment.
- The Customer Code field is implemented as `custentity_customer_code`; update the script and SDF object if the target account already uses a different field.
- Concurrent Customer creation with the same prefix can generate duplicate candidate codes because the requirement uses a search-based sequence in `beforeSubmit` rather than a locked custom sequence record.
- Deployments are configured with `TESTING` status for manual Sandbox validation and should be reviewed before any production release.
