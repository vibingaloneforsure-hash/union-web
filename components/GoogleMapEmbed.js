import { buildGoogleMapsEmbedUrl, buildGoogleMapsUrl, buildDirectionsUrl, buildGoogleMapsSearchUrl } from '../lib/directory';

export default function GoogleMapEmbed({ business, query, city, title, height = 320 }) {
  const src = buildGoogleMapsEmbedUrl({ business, query, city });
  const mapsUrl = business ? buildGoogleMapsUrl(business) : buildGoogleMapsSearchUrl(query, city);
  const dirUrl = business ? buildDirectionsUrl(business) : null;
  const frameTitle =
    title ||
    (business ? `Google Map location for ${business.name}` : `Google Maps results for ${query || 'local businesses'} ${city ? `in ${city}` : 'near you'}`);

  return (
    <div className="map-box">
      <div className="map-frame" style={{ height }}>
        <iframe
          title={frameTitle}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="row map-actions">
        <a className="btn o" href={mapsUrl} target="_blank" rel="noopener noreferrer">
          Open in Google Maps
        </a>
        {dirUrl && (
          <a className="btn" href={dirUrl} target="_blank" rel="noopener noreferrer">
            Get directions
          </a>
        )}
      </div>
    </div>
  );
}
