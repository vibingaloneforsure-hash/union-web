import { Page } from '../../components/Auth';
export default function P() {
  return <Page title="Privacy policy">
    <p className="note">Draft text. Get it checked by a lawyer before going live.</p>
    <div><h3>{"What we collect"}</h3><p>{"Your email, phone number, business details and enquiries."}</p></div>
    <div><h3>{"Why"}</h3><p>{"To run your account, show your listing and deliver enquiries."}</p></div>
    <div><h3>{"Who sees it"}</h3><p>{"Listing details are public. An enquiry is seen by our team and shared with the business you send it to."}</p></div>
    <div><h3>{"Your choices"}</h3><p>{"You can ask us to correct or delete your data."}</p></div>
  </Page>;
}
