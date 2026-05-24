import { Mail, Send, ShieldCheck, Tags } from 'lucide-react';

export default function Pipeline() {
  return (
    <div className="pipeline" aria-label="Modmail triage pipeline">
      <div className="pipeline-beam" />
      <div className="pipe-node active">
        <Mail size={20} />
        <span>Modmail</span>
      </div>
      <div className="pipe-line" />
      <div className="pipe-node center">
        <Tags size={22} />
        <span>Label</span>
      </div>
      <div className="pipe-line" />
      <div className="pipe-node">
        <ShieldCheck size={20} />
        <span>Context</span>
      </div>
      <div className="pipe-line" />
      <div className="pipe-node">
        <Send size={20} />
        <span>Reply</span>
      </div>
    </div>
  );
}
