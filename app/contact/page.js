import { Page } from '../../components/Auth';

// Type your real details between the quotes.
const EMAIL = '';
const PHONE = '';

export default function Contact() {
  return <Page title="Contact us">
    <p>Own a shop? Tell us its name, category, phone number and address. We will add it to Union.</p>
    <div className="card"><h3>Email</h3>{EMAIL ? <a href={'mailto:' + EMAIL}>{EMAIL}</a> : <p className="muted">Coming soon.</p>}</div>
    <div className="card"><h3>Phone</h3>{PHONE ? <a href={'tel:' + PHONE}>{PHONE}</a> : <p className="muted">Coming soon.</p>}</div>
  </Page>;
}
