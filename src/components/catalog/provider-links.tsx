'use client';

import {sendCatalogEvent} from '@/components/catalog-events';
import type {PublicProviderLink} from '@/lib/catalog/types';

export type ProviderGroup = {
  key: string;
  heading: string;
  detail: string;
  links: Array<PublicProviderLink & {label: string; territory: string}>;
};

/**
 * Provider buttons grouped by edition/format. Each button names the
 * destination provider. Redirect links go through `/go/:id` (counted
 * server-side); direct links are counted with a beacon.
 */
export function ProviderLinks({
  groups,
  labels
}: {
  groups: ProviderGroup[];
  labels: {title: string; leaving: string; affiliate: string; affiliateLink: string; disclosureHref: string; none: string};
}) {
  const hasAffiliate = groups.some((group) => group.links.some((link) => link.affiliate));
  return (
    <section className="provider-box" aria-labelledby="provider-box-title">
      <h2 id="provider-box-title">{labels.title}</h2>
      {groups.length === 0 ? (
        <p className="provider-box-empty">{labels.none}</p>
      ) : (
        groups.map((group) => (
          <div className="provider-group" key={group.key}>
            <p className="provider-group-heading">
              <strong>{group.heading}</strong>
              {group.detail && <span>{group.detail}</span>}
            </p>
            <ul>
              {group.links.map((link) => (
                <li key={link.id}>
                  <a
                    className="provider-button"
                    href={link.href}
                    target="_blank"
                    rel={`noopener noreferrer${link.affiliate ? ' sponsored' : ''} nofollow`}
                    onClick={() => {
                      if (link.direct && !link.legacy) void sendCatalogEvent({type: 'outbound_click', linkId: link.id});
                    }}
                  >
                    <span>{link.label}</span>
                    {link.territory && <small>{link.territory}</small>}
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5" /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
      <p className="provider-box-note">{labels.leaving}</p>
      {hasAffiliate && (
        <p className="provider-box-note">
          {labels.affiliate} <a href={labels.disclosureHref}>{labels.affiliateLink}</a>
        </p>
      )}
    </section>
  );
}
