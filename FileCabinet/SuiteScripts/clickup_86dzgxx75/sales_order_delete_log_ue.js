/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenario 6
 * Log key Sales Order details when a Sales Order is deleted.
 */
define([], () => {
    function afterSubmit(context) {
        if (context.type !== context.UserEventType.DELETE) {
            return;
        }

        const deletedSalesOrder = context.oldRecord;

        log.audit({
            title: 'Sales Order deleted',
            details: {
                salesOrderId: deletedSalesOrder.id,
                tranId: deletedSalesOrder.getValue({ fieldId: 'tranid' }),
                customerName: deletedSalesOrder.getText({ fieldId: 'entity' }),
                totalAmount: deletedSalesOrder.getValue({ fieldId: 'total' })
            }
        });
    }

    return {
        afterSubmit
    };
});
