import { Page } from '../../components/Auth';
export default function P() {
  return <Page title="Refunds and cancellation">
    <p className="note">Draft text. Get it checked by a lawyer before going live.</p>
    <div><h3>{"Cancel"}</h3><p>{"You can cancel the paid plan at any time. It stays active until the paid month ends."}</p></div>
    <div><h3>{"Refunds"}</h3><p>{"We refund a duplicate or wrong charge. Other payments for a started month are not refunded."}</p></div>
  </Page>;
}
