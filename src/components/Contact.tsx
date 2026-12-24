import Section from './Section';
import Terminal from './Terminal';
import MailComposer from './MailComposer';

export default function Contact() {
  return (
    <div className="border-t border-border bg-[linear-gradient(to_bottom,var(--background-secondary),var(--background))]">
      <Section id="contact" heading="Tell me what you want to build" intro="A project, a role or a question. Pick whichever channel suits you.">
        <div data-reveal className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Terminal />
          <MailComposer />
        </div>
      </Section>
    </div>
  );
}
