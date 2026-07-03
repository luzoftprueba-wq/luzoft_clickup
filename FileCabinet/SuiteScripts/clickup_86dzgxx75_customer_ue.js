/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenarios 4 and 5.
 * Assigns a default sales rep and generates a customer code before a new customer is saved.
 */
define(['N/runtime', 'N/search'], (runtime, search) => {
  const PARAM_DEFAULT_SALES_REP = 'custscript_cu86dzgxx75_default_salesrep';
  const PARAM_CUSTOMER_CODE_FIELD = 'custscript_cu86dzgxx75_customer_code_fld';
  const DEFAULT_CUSTOMER_CODE_FIELD = 'entityid';
  const CUSTOMER_CODE_PREFIX_LENGTH = 3;
  const CUSTOMER_CODE_SEQUENCE_LENGTH = 3;

  const beforeSubmit = (context) => {
    if (context.type !== context.UserEventType.CREATE) {
      return;
    }

    const customerRecord = context.newRecord;
    assignDefaultSalesRep(customerRecord);
    assignCustomerCode(customerRecord);
  };

  const assignDefaultSalesRep = (customerRecord) => {
    const currentSalesRep = customerRecord.getValue({ fieldId: 'salesrep' });
    if (currentSalesRep) {
      return;
    }

    const defaultSalesRep = runtime.getCurrentScript().getParameter({ name: PARAM_DEFAULT_SALES_REP });
    if (!defaultSalesRep) {
      log.audit({
        title: 'Default Sales Rep not configured',
        details: `Set script parameter ${PARAM_DEFAULT_SALES_REP} to assign a default Sales Rep.`,
      });
      return;
    }

    customerRecord.setValue({
      fieldId: 'salesrep',
      value: defaultSalesRep,
    });
  };

  const assignCustomerCode = (customerRecord) => {
    const customerCodeField = getCustomerCodeField();
    const existingCustomerCode = customerRecord.getValue({ fieldId: customerCodeField });
    if (existingCustomerCode) {
      return;
    }

    const prefix = buildCustomerCodePrefix(customerRecord);
    const nextSequence = findNextCustomerCodeSequence(prefix, customerCodeField);
    const customerCode = `${prefix}${String(nextSequence).padStart(CUSTOMER_CODE_SEQUENCE_LENGTH, '0')}`;

    customerRecord.setValue({
      fieldId: customerCodeField,
      value: customerCode,
    });
  };

  const getCustomerCodeField = () => runtime.getCurrentScript().getParameter({
    name: PARAM_CUSTOMER_CODE_FIELD,
  }) || DEFAULT_CUSTOMER_CODE_FIELD;

  const buildCustomerCodePrefix = (customerRecord) => {
    const companyName = customerRecord.getValue({ fieldId: 'companyname' });
    const firstName = customerRecord.getValue({ fieldId: 'firstname' });
    const lastName = customerRecord.getValue({ fieldId: 'lastname' });
    const entityId = customerRecord.getValue({ fieldId: 'entityid' });
    const sourceName = companyName || `${firstName || ''} ${lastName || ''}`.trim() || entityId || 'CUS';
    const lettersOnly = sourceName.toUpperCase().replace(/[^A-Z]/g, '');

    return (lettersOnly || 'CUS').substring(0, CUSTOMER_CODE_PREFIX_LENGTH).padEnd(CUSTOMER_CODE_PREFIX_LENGTH, 'X');
  };

  const findNextCustomerCodeSequence = (prefix, customerCodeField) => {
    let highestSequence = 0;

    search.create({
      type: search.Type.CUSTOMER,
      filters: [
        [customerCodeField, 'startswith', prefix],
      ],
      columns: [
        search.createColumn({ name: customerCodeField, sort: search.Sort.DESC }),
      ],
    }).run().each((result) => {
      const customerCode = result.getValue({ name: customerCodeField }) || '';
      const sequence = parseInt(customerCode.substring(prefix.length), 10);
      if (!Number.isNaN(sequence) && sequence > highestSequence) {
        highestSequence = sequence;
      }

      return true;
    });

    return highestSequence + 1;
  };

  return { beforeSubmit };
});
