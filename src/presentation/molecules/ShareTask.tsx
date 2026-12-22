import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';

type Status = 'idle' | 'copied' | 'failed';

/**
 * Copies a link that brings this very task, so a teacher can send one task to a whole class.
 * Where the clipboard is refused, the link is shown to copy by hand.
 */
export function ShareTask({ address }: { address: string }) {
  const { m } = useI18n();
  const [status, setStatus] = useState<Status>('idle');
  const copy = () =>
    navigator.clipboard.writeText(address).then(
      () => setStatus('copied'),
      () => setStatus('failed'),
    );
  return (
    <div className="share-task">
      <button type="button" className="text-button" onClick={() => void copy()}>
        {m.share.copy}
      </button>
      <p role="status">{status === 'copied' ? m.share.copied : status === 'failed' ? m.share.failed : ''}</p>
      {status === 'failed' && <input readOnly aria-label={m.share.label} value={address} onFocus={(event) => event.target.select()} />}
    </div>
  );
}
