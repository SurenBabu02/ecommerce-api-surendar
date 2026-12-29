import { events } from '@dropins/tools/event-bus.js';
import { loadCSS } from '../../aem.js';

export const FREE_SHIPPING_THRESHOLD = 50;

/**
 * Creates a message element that follows the cart subtotal.
 * Used by the cart and mini cart blocks.
 * @returns {HTMLElement}
 */
export default function createFreeShippingMessage() {
  loadCSS(
    `${window.hlx.codeBasePath}/scripts/components/free-shipping-message/free-shipping-message.css`,
  );

  const message = document.createElement('p');
  message.className = 'free-shipping-message';
  message.setAttribute('role', 'status');

  const update = (cartData) => {
    const subtotal = cartData?.subtotal?.excludingTax;
    if (!subtotal || !cartData.totalQuantity) {
      message.hidden = true;
      return;
    }

    const remaining = FREE_SHIPPING_THRESHOLD - subtotal.value;
    const reached = remaining <= 0;

    const formatted = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: subtotal.currency || 'USD',
    }).format(Math.max(remaining, 0));

    message.classList.toggle('free-shipping-message--reached', reached);
    message.textContent = reached
      ? 'You qualify for free shipping!'
      : `Free shipping on orders over $${FREE_SHIPPING_THRESHOLD} — add ${formatted} more to qualify.`;
    message.hidden = false;
  };

  events.on('cart/data', update, { eager: true });
  return message;
}
