import { useState, type FormEvent } from 'react';
import { Check, Copy, Download, ExternalLink, Mail, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { ModalMotionBlock, ModalMotionGroup } from '@/src/components/ui/ModalMotion';
import type { ProfileData, SocialItem } from '@/src/types/portfolio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
  socials: SocialItem[];
}

export function ContactModal({
  isOpen,
  onClose,
  profile,
  socials,
}: ContactModalProps) {
  const emailSocial = socials.find((s) => s.platform === 'email');
  const contactEmail = emailSocial?.label || 'ckchamindukavya@gmail.com';

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNote(null);

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setFormError('Please fill in your name, email address, and message.');
      return;
    }

    const emailSubject = encodeURIComponent(
      subject.trim() || `Portfolio Inquiry from ${name.trim()}`
    );
    const emailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${senderEmail.trim()}\n\n${message.trim()}`
    );

    const mailtoHref = `mailto:${contactEmail}?subject=${emailSubject}&body=${emailBody}`;
    window.location.href = mailtoHref;

    setSubmittedNote(
      `Your email client has been prepared to send to ${contactEmail}. You can also copy the address directly above.`
    );
    setName('');
    setSenderEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="The Communication Center — Contact"
      subtitle="Location 05 · Direct Channels, Socials & CV"
      maxWidthClass="max-w-4xl"
    >
      <ModalMotionGroup className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Direct Links & Download CV */}
        <ModalMotionBlock className="lg:col-span-5 space-y-4">
          <section className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-4">
            <h3 className="font-display text-base font-extrabold text-black">
              Direct Channels
            </h3>

            <div className="border-2 border-black p-3 bg-white space-y-2">
              <p className="font-mono-tabular text-xs text-black/70">Email</p>
              <a
                href={`mailto:${contactEmail}`}
                className="block text-sm font-bold text-black underline underline-offset-4 break-all"
              >
                {contactEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="ink-btn inline-flex items-center gap-1.5 bg-white text-black px-3 py-1.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2">
              <p className="font-mono-tabular text-xs font-bold text-black/70">
                Social Profiles
              </p>
              <ul className="space-y-2">
                {socials
                  .filter((s) => s.platform !== 'email')
                  .map((social, idx) => (
                    <motion.li
                      key={social.platform}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18, delay: 0.08 + idx * 0.04 }}
                    >
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ink-btn w-full flex items-center justify-between gap-2 bg-white text-black px-3.5 py-2.5 text-xs font-bold hover:bg-black hover:text-white"
                      >
                        <span className="capitalize">{social.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </motion.li>
                  ))}
              </ul>
            </div>

            <div className="pt-2 border-t-2 border-black">
              <a
                href={profile.cv_file}
                download
                className="ink-btn w-full inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-3 text-xs font-bold hover:bg-white hover:text-black"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download CV (PDF)</span>
              </a>
            </div>
          </section>
        </ModalMotionBlock>

        {/* Right Column: Contact Form */}
        <ModalMotionBlock className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-4"
          >
            <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
              <Mail className="w-5 h-5 text-black" aria-hidden="true" />
              <h3 className="font-display text-base font-extrabold text-black">
                Send a Dispatch
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-black">Your Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-black">Your Email *</span>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-black">Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Engineering opportunity or collaboration"
                className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-black">Message *</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40 resize-y"
              />
            </label>

            {formError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black"
              >
                {formError}
              </motion.p>
            )}

            {submittedNote && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="status"
                className="border-2 border-black bg-black text-white px-3 py-2 text-xs font-medium"
              >
                {submittedNote}
              </motion.p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="ink-btn inline-flex items-center gap-2 bg-black text-white px-5 py-2.5 text-xs font-bold hover:bg-white hover:text-black cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send Message</span>
              </button>
            </div>
          </form>
        </ModalMotionBlock>
      </ModalMotionGroup>
    </GameModalShell>
  );
}
