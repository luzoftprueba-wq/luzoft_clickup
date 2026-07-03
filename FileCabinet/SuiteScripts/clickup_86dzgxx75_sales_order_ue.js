/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenario 6.
 * Logs deleted Sales Order details after deletion.
 */
define([], () => {
  const afterSubmit = (context) => {
    if (context.type !== context.UserEventType.DELETE) {
      return;
    }

    const salesOrder = context.oldRecord;
    log.audit({
      title: 'Sales Order deleted',
      details: {
        salesOrderId: salesOrder.id,
        transactionId: salesOrder.getValue({ fieldId: 'tranid' }),
        customerName: salesOrder.getText({ fieldId: 'entity' }),
        totalAmount: salesOrder.getValue({ fieldId: 'total' }),
      },
    });
  };

  return { afterSubmit };
});
