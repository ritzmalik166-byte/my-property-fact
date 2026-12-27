'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ListingPageSeoContent from '@/app/(home)/components/common/ListingPageSeoContent';
import { MpfPriceText } from '../PropertyCard';
import { sanitizeCityDescriptionHtml } from '@/lib/cityMonumentImageUrl';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';
import { animateRowsStagger, animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';

export default function MpfCityGuideSection({
  cityData,
  projects = [],
  faqs = [],
  listingContent = null,
  onConsult,
}) {
  const cityName = formatNoidaExtensionText(cityData?.cityName?.trim()) || 'City';
  const descriptionHtml = sanitizeCityDescriptionHtml(cityData?.cityDescription || '', cityName);
  const snapshotRows = Array.isArray(projects) ? projects.slice(0, 6) : [];
  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.question && f?.answer) : [];

  const guideRef = useScrollAnimation((el) => {
    animateMaskedHeadline(el, '.mpf-city-guide__header h2, .mpf-city-guide__block h3');
    animateParagraphStagger(el, '.mpf-city-guide__html p');
    animateRowsStagger(el, '.mpf-snapshot-table tbody tr');
    animateRowsStagger(el, '.mpf-city-faq-row');
  }, [cityName]);

  const bottomRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-city-check-box, .mpf-city-cta-banner', 0.09);
    animateStaggerElements(el, '.mpf-city-check-grid > *', { y: 16, stagger: 0.05 });
  }, [cityName]);

  return (
    <>
      <section ref={guideRef} className="mpf-city-guide" aria-labelledby="mpf-city-guide-heading">
        <div className="mpf-container">
          <div className="mpf-city-guide__header">
            <h2 id="mpf-city-guide-heading">
              Everything You Need to Know Before Buying in {cityName}
            </h2>
          </div>

          <div className="mpf-city-guide__block">
            <h3>Property in {cityName}: Your Complete Guide</h3>
            {descriptionHtml ? (
              <div
                className="mpf-city-guide__html"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
            ) : (
              <div className="mpf-city-guide__html">
                <p>
                  Discover verified residential and commercial developments across {cityName}. Review
                  configurations, connectivity, possession timelines, and developer track records
                  before shortlisting your ideal property.
                </p>
              </div>
            )}

            <button
              type="button"
              className="mpf-city-guide__expert-link"
              onClick={() => onConsult?.(`Property Consultation — ${cityName}`)}
            >
              <span>Talk to a {cityName} property expert</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          {snapshotRows.length > 0 ? (
            <div className="mpf-city-guide__block">
              <h3>Current Listings Snapshot</h3>
              <p style={{ margin: '0 0 14px', fontSize: 14, color: '#0f172a' }}>
                Verified projects currently listed on My Property Fact in {cityName}:
              </p>

              <div className="mpf-snapshot-card">
                <div className="mpf-snapshot-scroll">
                  <table className="mpf-snapshot-table">
                    <thead>
                      <tr>
                        <th>PROJECT</th>
                        <th>LOCALITY</th>
                        <th>CONFIGURATION</th>
                        <th>STARTING PRICE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snapshotRows.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <Link href={item.href} className="mpf-snapshot-table__project">
                              {item.title}
                            </Link>
                          </td>
                          <td>{item.projectLocality || item.location || cityName}</td>
                          <td>{item.spec1 || item.configuration || item.category}</td>
                          <td className="mpf-snapshot-table__price">
                            <MpfPriceText
                              pricePrefix={item.pricePrefix}
                              priceSuffix={item.priceSuffix}
                              price={item.price}
                            />
                          </td>
                          <td>
                            <span className="mpf-snapshot-table__status">
                              {item.badge || 'Verified'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}

          {listingContent?.content ? (
            <div className="mpf-city-guide__block">
              <ListingPageSeoContent content={listingContent} />
            </div>
          ) : null}

          {validFaqs.length > 0 ? (
            <div className="mpf-city-guide__block" style={{ marginBottom: 42 }}>
              <h3>Frequently Asked Questions</h3>
              <p style={{ margin: 0, fontSize: 14, color: '#0f172a' }}>
                Common questions and answers for homebuyers exploring properties in {cityName}.
              </p>

              <div className="mpf-city-faqs-box">
                {validFaqs.map((faq, idx) => (
                  <div key={`${faq.question}-${idx}`} className="mpf-city-faq-row">
                    <h4 className="mpf-city-faq-q">
                      {idx + 1}. {faq.question}
                    </h4>
                    <p className="mpf-city-faq-a">
                      <strong>Ans:</strong> {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <div ref={bottomRef} className="mpf-city-bottom-band">
        <div className="mpf-container">
          <div className="mpf-city-check-box">
            <h3>What to Check Before Buying in {cityName}</h3>
            <p>
              Confirm the builder&apos;s delivery track record for under-construction projects.
              Verify carpet area against any quoted super built-up figure, review RERA registration
              details, and arrange an independent site visit before signing.
            </p>
          </div>

          <div className="mpf-city-cta-banner">
            <div>
              <h3>Find Your Ideal Property in {cityName}</h3>
              <p>
                Looking for apartments, villas, or commercial investments in {cityName}? Our advisory
                team can help shortlist RERA-verified projects tailored to your budget and preferred
                locality.
              </p>
            </div>
            <button
              type="button"
              className="mpf-city-cta-btn"
              onClick={() => onConsult?.(`Expert Callback — ${cityName}`)}
            >
              Talk to an expert
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
