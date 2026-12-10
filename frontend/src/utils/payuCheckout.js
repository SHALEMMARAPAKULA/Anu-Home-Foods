import api from '../services/api';

/**
 * Dynamically creates and submits a POST form to PayU Hosted Checkout
 * (https://secure.payu.in/_payment in live mode or https://test.payu.in/_payment in test mode).
 */
export const submitPayuHostedForm = ({ actionUrl, payuParams }) => {
  if (!actionUrl || !payuParams || typeof document === 'undefined') {
    return false;
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = actionUrl;
  form.style.display = 'none';

  for (const [key, value] of Object.entries(payuParams)) {
    if (value === undefined || value === null) continue;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = String(value);
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  return true;
};

/**
 * Initiates a server-side PayU checkout session (with backend-calculated amount and SHA-512 hash)
 * and redirects the customer to PayU Hosted Checkout.
 */
export const launchPayuForOrder = async ({
  orderId,
  token = null,
  onStatusChange = () => {}
}) => {
  onStatusChange({ stage: 'CREATING_GATEWAY_ORDER' });
  const frontendOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const initRes = await api.createPaymentOrder(orderId, token, frontendOrigin);

  if (!initRes || !initRes.success || !initRes.actionUrl || !initRes.payuParams) {
    return {
      success: false,
      message: initRes?.message || 'Could not initiate PayU payment checkout.'
    };
  }

  onStatusChange({ stage: 'REDIRECTING_TO_PAYU' });
  const submitted = submitPayuHostedForm({
    actionUrl: initRes.actionUrl,
    payuParams: initRes.payuParams
  });

  if (!submitted) {
    return {
      success: false,
      message: 'Browser could not open PayU Hosted Checkout.'
    };
  }

  return {
    success: true,
    redirecting: true,
    txnid: initRes.txnid
  };
};
