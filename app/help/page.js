import { Page } from '../../components/Auth';
export default function P() {
  return <Page title="Help">
    <div><h3>{"How do I list my business?"}</h3><p>{"Sign in, choose business owner, and open \"List your business\"."}</p></div>
    <div><h3>{"Why is my listing not showing?"}</h3><p>{"It appears after an admin approves it."}</p></div>
    <div><h3>{"How do I contact a business?"}</h3><p>{"Call the number on its profile, or sign in as a client and send an enquiry."}</p></div>
  </Page>;
}
