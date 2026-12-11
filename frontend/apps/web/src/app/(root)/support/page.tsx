import type { Metadata } from 'next';
import { config } from '@/config';
import { LegalPage } from '../legal';

export const metadata: Metadata = { title: 'Support · FeMate' };

export default function Support() {
  return (
    <LegalPage title="Support">
      <p>Need help with FeMate, found a bug, or have a question about your data? Reach us here:</p>
      <ul>
        <li>
          GitHub issues: <a href={`${config.github}/issues`}>{`${config.github}/issues`}</a>
        </li>
        <li>
          Telegram: <a href={config.telegram}>@femate_uz_bot</a>
        </li>
      </ul>

      <h2>Common questions</h2>
      <p>
        <strong>How do I delete my account?</strong> In the app, open Profile → Security → Delete account. Everything is deleted right away.
      </p>
      <p>
        <strong>Is my real bank connected?</strong> No. Bank accounts in FeMate are simulated, and no real money moves.
      </p>
      <p>
        <strong>Is the FeMate card a real card?</strong> No. It is a virtual Visa issued in the Lithic sandbox (test mode). It holds no real money
        and cannot pay in real shops. Purchases are simulated in the app.
      </p>
      <p>
        <strong>Can the AI move my money?</strong> Only within the permission level and limits you set, and every action is in the audit log.
        You can stop the agent at any time.
      </p>
      <p>
        See also our <a href="/privacy/">privacy policy</a>.
      </p>
    </LegalPage>
  );
}
