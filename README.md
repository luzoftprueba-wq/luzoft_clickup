# ClickUp 86dzgxx75 SuiteScript Exercises

This SDF project contains User Event scripts for the requested training scenarios.

## Sandbox testing instructions

1. Deploy the project to a NetSuite Sandbox account only.
2. Open **Customization > Scripting > Script Deployments** and confirm both deployments are in `Testing` status.
3. Edit `CU 86dzgxx75 Customer Automation UE` and set `Default Sales Rep` to the employee that should be assigned automatically.
4. Leave `Customer Code Field ID` as `entityid`, or set it to the internal ID of a custom customer field if the account uses a dedicated Customer Code field.
5. Create a Customer named `John Smith` without a Sales Rep. Verify that the Sales Rep is populated before save and that the configured customer-code field is `JOH001` when no prior `JOH` code exists.
6. Create another Customer named `John Doe`. Verify that the configured customer-code field is `JOH002`.
7. Delete a test Sales Order. Verify the script execution log contains an audit entry titled `Sales Order deleted` with the Sales Order internal ID, transaction ID, customer name, and total amount.

## Assumptions and risks

- The default Sales Rep is account-specific, so it is configured through the script parameter `custscript_cu86dzgxx75_default_salesrep` instead of hard-coded.
- The Customer Code target field varies by account. The script defaults to `entityid`, but the deployment parameter can be changed to a custom field internal ID.
- Customer code generation checks existing matching codes at save time. Very high-concurrency customer creation with the same prefix could require a stronger locking or custom-sequence strategy.
