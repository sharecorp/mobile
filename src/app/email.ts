import { Catalog, Product } from './catalog';

/** Plain text version of a product description. */
export function bodyToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('li').forEach((li) => li.prepend('- '));
  return (doc.body.textContent ?? '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function productMailto(catalog: Catalog, product: Product, name: string, address: string): string {
  const resources = [...product.specs, ...product.labels, ...product.safety].map((d) => catalog.webUrl(d.web));
  const body = [
    `Hello ${name.trim()},`.replace(' ,', ','),
    bodyToText(product.body),
    `Please view the product here with even more information!\nhttp://sharecorp.com/node/${product.id}`,
    resources.length ? `Resources:\n${resources.join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')
    .replace(/\n/g, '\r\n');
  return `mailto:${encodeURIComponent(address.trim()).replace(/%40/g, '@')}?subject=${encodeURIComponent(product.title)}&body=${encodeURIComponent(body)}`;
}
