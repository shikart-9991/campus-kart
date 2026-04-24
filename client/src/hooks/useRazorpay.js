// NEW FILE: client/src/hooks/useRazorpay.js
// Dynamically loads the Razorpay checkout script and returns
// an openCheckout() function you call with the order options.

import { useCallback } from 'react';

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

function loadScript(src) {
  return new Promise((resolve) => {
    // Already loaded
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useRazorpay() {
  /**
   * openCheckout(options)
   *
   * options = {
   *   key, orderId, amount, currency, name, description, prefill,
   *   onSuccess: (response) => void,
   *   onDismiss: () => void,
   * }
   *
   * response from Razorpay:
   * {
   *   razorpay_order_id, razorpay_payment_id, razorpay_signature
   * }
   */
  const openCheckout = useCallback(async (options) => {
    const loaded = await loadScript(RAZORPAY_SCRIPT);
    if (!loaded) {
      alert('Razorpay SDK failed to load. Check your internet connection.');
      return;
    }

    const rzp = new window.Razorpay({
      key:         options.key,
      amount:      options.amount,       // in paise from server
      currency:    options.currency || 'INR',
      order_id:    options.orderId,
      name:        options.name || 'Campus Kart',
      description: options.description  || 'Campus Kart Payment',
      image:       '/logo192.png',       // optional — add your logo to /public

      prefill: {
        name:    options.prefill?.name    || '',
        email:   options.prefill?.email   || '',
        contact: options.prefill?.contact || '',
      },

      theme: {
        color: '#F5A623',    // matches Campus Kart amber brand
      },

      modal: {
        ondismiss: () => {
          options.onDismiss?.();
        },
      },

      handler: (response) => {
        // Called when payment is authorised (before capture)
        options.onSuccess?.(response);
      },
    });

    rzp.open();
  }, []);

  return { openCheckout };
}
