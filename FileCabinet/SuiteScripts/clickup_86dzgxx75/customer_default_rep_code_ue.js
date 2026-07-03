/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 *
 * ClickUp 86dzgxx75 - Scenarios 4 and 5.
 * Assigns a default sales rep and customer code before a new Customer is saved.
 */
define(['N/search'], (search) => {
  const DEFAULT_SALES_REP_ID = 'CHANGE_ME_DEFAULT_SALES_REP_INTERNAL_ID';
  const CUSTOMER_CODE_FIELD_ID = 'custentity_customer_code';

  const beforeSubmit = (context) => {
    if (context.type !== context.UserEventType.CREATE) {
      return;
    }

    const customer = context.newRecord;

    assignDefaultSalesRep(customer);
    assignCustomerCode(customer);
  };

  const assignDefaultSalesRep = (customer) => {
    const currentSalesRep = customer.getValue({ fieldId: 'salesrep' });

    if (!currentSalesRep && DEFAULT_SALES_REP_ID && !DEFAULT_SALES_REP_ID.startsWith('CHANGE_ME')) {
      customer.setValue({
        fieldId: 'salesrep',
        value: DEFAULT_SALES_REP_ID
      });
    }
  };

  const assignCustomerCode = (customer) => {
    const currentCode = customer.getValue({ fieldId: CUSTOMER_CODE_FIELD_ID });

    if (currentCode) {
      return;
    }

    const prefix = buildCustomerCodePrefix(customer);
    const nextNumber = findNextCustomerCodeNumber(prefix);

    customer.setValue({
      fieldId: CUSTOMER_CODE_FIELD_ID,
      value: `${prefix}${String(nextNumber).padStart(3, '0')}`
    });
  };

  const buildCustomerCodePrefix = (customer) => {
    const companyName = customer.getValue({ fieldId: 'companyname' });
    const entityId = customer.getValue({ fieldId: 'entityid' });
    const firstName = customer.getValue({ fieldId: 'firstname' });
    const lastName = customer.getValue({ fieldId: 'lastname' });
    const sourceName = companyName || entityId || `${firstName || ''} ${lastName || ''}`;
    const letters = String(sourceName).replace(/[^A-Za-z]/g, '').toUpperCase();

    return (letters.slice(0, 3) || 'CUS').padEnd(3, 'X');
  };

  const findNextCustomerCodeNumber = (prefix) => {
    let maxNumber = 0;

    search.create({
      type: search.Type.CUSTOMER,
      filters: [
        [CUSTOMER_CODE_FIELD_ID, 'startswith', prefix]
      ],
      columns: [
        search.createColumn({ name: CUSTOMER_CODE_FIELD_ID, sort: search.Sort.DESC })
      ]
    }).run().each((result) => {
      const code = result.getValue({ name: CUSTOMER_CODE_FIELD_ID });
      const match = String(code || '').match(new RegExp(`^${prefix}(\\d+)$`));

      if (match) {
        maxNumber = Math.max(maxNumber, Number(match[1]));
      }

      return true;
    });

    return maxNumber + 1;
  };

  return { beforeSubmit };
});
