/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenarios 4 and 5
 * - Assign a default Sales Rep when a Customer is created without one.
 * - Generate a unique Customer Code based on the first three letters of the customer name.
 */
define(['N/runtime', 'N/search'], (runtime, search) => {
    const SALES_REP_FIELD_ID = 'salesrep';
    const DEFAULT_CUSTOMER_CODE_FIELD_ID = 'custentity_customer_code';
    const DEFAULT_SEQUENCE_PADDING = 3;

    const PARAM_DEFAULT_SALES_REP = 'custscript_luz_default_sales_rep';
    const PARAM_CUSTOMER_CODE_FIELD = 'custscript_luz_customer_code_field';

    function beforeSubmit(context) {
        if (context.type !== context.UserEventType.CREATE) {
            return;
        }

        const customerRecord = context.newRecord;

        assignDefaultSalesRep(customerRecord);
        assignCustomerCode(customerRecord);
    }

    function assignDefaultSalesRep(customerRecord) {
        const currentSalesRep = customerRecord.getValue({ fieldId: SALES_REP_FIELD_ID });

        if (currentSalesRep) {
            return;
        }

        const defaultSalesRep = runtime.getCurrentScript().getParameter({
            name: PARAM_DEFAULT_SALES_REP
        });

        if (!defaultSalesRep) {
            log.audit({
                title: 'Default Sales Rep not configured',
                details: `Set script parameter ${PARAM_DEFAULT_SALES_REP} to enable automatic assignment.`
            });
            return;
        }

        customerRecord.setValue({
            fieldId: SALES_REP_FIELD_ID,
            value: defaultSalesRep
        });
    }

    function assignCustomerCode(customerRecord) {
        const customerCodeFieldId = getCustomerCodeFieldId();
        const existingCustomerCode = customerRecord.getValue({ fieldId: customerCodeFieldId });

        if (existingCustomerCode) {
            return;
        }

        const prefix = buildCustomerCodePrefix(customerRecord);
        const nextSequence = findNextCustomerCodeSequence(customerCodeFieldId, prefix);

        customerRecord.setValue({
            fieldId: customerCodeFieldId,
            value: `${prefix}${String(nextSequence).padStart(DEFAULT_SEQUENCE_PADDING, '0')}`
        });
    }

    function getCustomerCodeFieldId() {
        return runtime.getCurrentScript().getParameter({
            name: PARAM_CUSTOMER_CODE_FIELD
        }) || DEFAULT_CUSTOMER_CODE_FIELD_ID;
    }

    function buildCustomerCodePrefix(customerRecord) {
        const customerName = customerRecord.getValue({ fieldId: 'companyname' })
            || customerRecord.getValue({ fieldId: 'firstname' })
            || customerRecord.getValue({ fieldId: 'entityid' })
            || 'CUS';

        return customerName
            .toString()
            .replace(/[^A-Za-z0-9]/g, '')
            .substring(0, 3)
            .toUpperCase()
            .padEnd(3, 'X');
    }

    function findNextCustomerCodeSequence(customerCodeFieldId, prefix) {
        let highestSequence = 0;

        search.create({
            type: search.Type.CUSTOMER,
            filters: [
                [customerCodeFieldId, search.Operator.STARTSWITH, prefix]
            ],
            columns: [
                search.createColumn({
                    name: customerCodeFieldId,
                    sort: search.Sort.DESC
                })
            ]
        }).run().each((result) => {
            const customerCode = result.getValue({ name: customerCodeFieldId });
            const sequence = parseCustomerCodeSequence(customerCode, prefix);

            if (sequence > highestSequence) {
                highestSequence = sequence;
            }

            return true;
        });

        return highestSequence + 1;
    }

    function parseCustomerCodeSequence(customerCode, prefix) {
        if (!customerCode || !customerCode.toString().startsWith(prefix)) {
            return 0;
        }

        const sequenceValue = customerCode.toString().substring(prefix.length);
        const sequence = Number.parseInt(sequenceValue, 10);

        return Number.isNaN(sequence) ? 0 : sequence;
    }

    return {
        beforeSubmit
    };
});
