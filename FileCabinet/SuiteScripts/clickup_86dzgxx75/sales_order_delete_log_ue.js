/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenario 6.
 * Logs key Sales Order details after deletion for reference.
 */
define(['N/log'], (log) => {
  const afterSubmit = (context) => {
    if (context.type !== context.UserEventType.DELETE) {
      return;
    }

    const salesOrder = context.oldRecord;
    const details = {
      salesOrderId: salesOrder.id,
      transactionNumber: salesOrder.getValue({ fieldId: 'tranid' }),
      customerName: salesOrder.getText({ fieldId: 'entity' }),
      totalAmount: salesOrder.getValue({ fieldId: 'total' })
    };

    log.audit({
      title: 'Deleted Sales Order',
      details
    });
  };

  return { afterSubmit };
});
