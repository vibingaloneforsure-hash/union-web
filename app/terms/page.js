import { Page } from '../../components/Auth';
export default function P() {
  return <Page title="Terms of use">
    <p className="note">Draft text. Get it checked by a lawyer before going live.</p>
    <div><h3>{"Listings"}</h3><p>{"We add businesses when their owners contact us. Owners must give us true details."}</p></div>
    <div><h3>{"Not allowed"}</h3><p>{"Fake listings, fake reviews, illegal services and copied content."}</p></div>
    <div><h3>{"Approval"}</h3><p>{"We may reject or remove a listing."}</p></div>
    <div><h3>{"No promised results"}</h3><p>{"Listing does not guarantee calls, customers or sales."}</p></div>
  </Page>;
}
