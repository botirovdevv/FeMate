import type { Metadata } from 'next';
import { config } from '@/config';
import { LegalPage } from '../legal';

export const metadata: Metadata = { title: 'Privacy policy · FeMate' };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="11 December 2026">
      <p>
        FeMate is a personal finance app with an AI assistant. This page explains what we store, why, who else sees it, and how to delete it.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>Your account: name, email address and a hashed password (we never store the password itself).</li>
        <li>Your budget settings: monthly income, fixed costs, savings goal, currency, language and daily report time.</li>
        <li>
          Your money data in FeMate: accounts and balances, expenses and income you add (typed, spoken, or forwarded as bank SMS), budgets, and
          family budget membership and requests.
        </li>
        <li>Your messages with the assistant, the actions it suggests or takes, and an audit log of those actions.</li>
        <li>If you link them: your Telegram chat ID and your device push notification token.</li>
        <li>
          If you issue a FeMate card: the card token, last four digits and expiry, and each purchase decision. The full card number and CVV are
          never stored by FeMate; they are fetched from the card issuer each time you choose to show them.
        </li>
      </ul>
      <p>FeMate does not connect to your real bank. Bank accounts in the app are simulated, and we do not use advertising or analytics trackers.</p>

      <h2>Who else processes it</h2>
      <ul>
        <li>OpenAI: the text of assistant chats and typed expenses, so the AI can answer and sort them.</li>
        <li>Groq: voice notes, only to turn speech into text. We do not keep the audio.</li>
        <li>Lithic: card issuing and purchase approval, if you issue a FeMate card.</li>
        <li>Telegram and Expo (Apple / Google push services): to deliver messages and notifications you turned on.</li>
      </ul>
      <p>We do not sell your data or share it with anyone else, except where the law requires it.</p>

      <h2>How long we keep it</h2>
      <p>We keep your data while your account exists. When you delete your account, all of it is deleted from our database right away.</p>

      <h2>Deleting your account</h2>
      <p>
        In the app, open Profile → Security → Delete account. This deletes your account and everything listed above, closes your FeMate card,
        and removes you from any family budget. If you manage a family budget, that family is deleted for all its members. It cannot be undone.
      </p>

      <h2>Children</h2>
      <p>FeMate is not meant for children under 13, and we do not knowingly collect their data.</p>

      <h2>Contact</h2>
      <p>
        Questions about your data: see the <a href="/support/">support page</a> or open an issue on{' '}
        <a href={`${config.github}/issues`}>GitHub</a>.
      </p>
    </LegalPage>
  );
}
