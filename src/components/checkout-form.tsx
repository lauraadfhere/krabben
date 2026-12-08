'use client';

import Link from 'next/link';
import {FormEvent, useState} from 'react';
import {useCart} from '@/components/cart-context';
import {useCartCatalog} from '@/components/cart-catalog';
import {useCurrency} from '@/components/currency-context';

type CheckoutFormProps = {
  locale: string;
  customerName: string;
  customerEmail: string;
  labels: {
    title: string;
    loading: string;
    unavailable: string;
    empty: string;
    shippingTitle: string;
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
    summary: string;
    subtotal: string;
    currencyNotice: string;
    placeOrder: string;
    submitting: string;
    pendingPayment: string;
    success: string;
    backToCart: string;
    browse: string;
    error: string;
  };
};

export function CheckoutForm({
  locale,
  customerName,
  customerEmail,
  labels
}: CheckoutFormProps) {
  const {formatPrice} = useCurrency();
  const {items, lines, state, subtotalMinor} = useCartCatalog();
  const {clearCart} = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const hasPaperback = lines.some(({book}) => book?.format === 'paperback');
  const currency = lines.find((line) => line.book)?.book?.currency ?? 'EUR';

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const data = new FormData(event.currentTarget);
      const response = await fetch('/api/account/checkout', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          items: items.map(({bookId, quantity}) => ({bookId, quantity})),
          shippingName: data.get('shippingName'),
          shippingAddress: data.get('shippingAddress'),
          shippingCity: data.get('shippingCity'),
          shippingPostalCode: data.get('shippingPostalCode'),
          shippingCountry: data.get('shippingCountry'),
          locale
        })
      });
      const result = await response.json() as {orderNumber?: string; error?: string};
      if (!response.ok || !result.orderNumber) {
        throw new Error(result.error ?? labels.error);
      }

      clearCart();
      setOrderNumber(result.orderNumber);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : labels.error);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderNumber) {
    return (
      <main className="portal-page dashboard-page">
        <header className="portal-header">
          <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
        </header>
        <section className="portal-panel checkout-success">
          <p className="portal-eyebrow">{labels.success}</p>
          <h1>{orderNumber}</h1>
          <p className="shelf-message">{labels.pendingPayment}</p>
          <Link className="portal-primary-button cart-continue-button" href={`/${locale}/account`}>
            {labels.title}
          </Link>
        </section>
      </main>
    );
  }

  const canPlaceOrder = state === 'ready' &&
    items.length > 0 &&
    lines.every(({item, book}) => (
      book !== null &&
      !book.isDemo &&
      (book.format === 'ebook' || item.quantity <= book.stockQuantity)
    ));

  return (
    <main className="portal-page dashboard-page">
      <header className="portal-header">
        <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
        <Link className="portal-back-link" href={`/${locale}/cart`}>{labels.backToCart}</Link>
      </header>
      <section className="dashboard-intro">
        <p className="portal-eyebrow">{labels.title}</p>
        <h1>{labels.title}</h1>
      </section>

      {state === 'loading' && <p className="shelf-message">{labels.loading}</p>}
      {state === 'error' && <p className="shelf-message shelf-message-error">{labels.unavailable}</p>}
      {state === 'ready' && items.length === 0 && (
        <section className="dashboard-section cart-empty-state">
          <p className="shelf-message">{labels.empty}</p>
          <Link className="portal-primary-button cart-continue-button" href={`/${locale}/catalog`}>
            {labels.browse}
          </Link>
        </section>
      )}

      {state === 'ready' && items.length > 0 && (
        <form className="checkout-layout" onSubmit={submitOrder}>
          <section className="dashboard-section checkout-fields">
            {hasPaperback && (
              <>
                <h2>{labels.shippingTitle}</h2>
                <label>
                  <span>{labels.fullName}</span>
                  <input autoComplete="name" defaultValue={customerName} maxLength={128} name="shippingName" required />
                </label>
                <label>
                  <span>{labels.address}</span>
                  <input autoComplete="street-address" maxLength={512} name="shippingAddress" required />
                </label>
                <div className="checkout-address-row">
                  <label>
                    <span>{labels.city}</span>
                    <input autoComplete="address-level2" maxLength={128} name="shippingCity" required />
                  </label>
                  <label>
                    <span>{labels.postalCode}</span>
                    <input autoComplete="postal-code" maxLength={24} name="shippingPostalCode" required />
                  </label>
                </div>
                <label>
                  <span>{labels.country}</span>
                  <input autoComplete="country" maxLength={2} name="shippingCountry" pattern="[A-Za-z]{2}" required />
                </label>
              </>
            )}
            <p className="checkout-email">{customerEmail}</p>
            <p className="checkout-notice">{labels.pendingPayment}</p>
            {error && <p className="portal-error" role="alert">{error}</p>}
            <button className="portal-primary-button" disabled={!canPlaceOrder || isSubmitting} type="submit">
              {isSubmitting ? labels.submitting : labels.placeOrder}
            </button>
          </section>

          <aside className="dashboard-section cart-summary">
            <h2>{labels.summary}</h2>
            <p className="checkout-subtotal">
              <span>{labels.subtotal}</span>
              <strong>{formatPrice(locale, currency, subtotalMinor)}</strong>
            </p>
            <p className="checkout-notice">{labels.currencyNotice}</p>
            <p className="checkout-notice">{labels.pendingPayment}</p>
          </aside>
        </form>
      )}
    </main>
  );
}
