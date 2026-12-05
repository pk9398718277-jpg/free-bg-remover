import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck, Sparkles } from 'lucide-react';

export type PageRoute =
  | '/'
  | '/about'
  | '/terms'
  | '/contact'
  | '/privacy-policy'
  | '/remove-background-from-image';

interface InfoPagesProps {
  route: Exclude<PageRoute, '/'>;
  onNavigateHome: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function InfoPages({ route, onNavigateHome, onNavigate }: InfoPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Question');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (trimmedMessage.length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }

    setFormError(null);

    try {
      const response = await fetch(
        'https://formsubmit.co/ajax/freebgremover.support@gmail.com',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            subject: subject,
            message: trimmedMessage,
            _subject: `[Free BG Remover] ${subject}`,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === 'false') {
        throw new Error('Message could not be sent.');
      }

      setSubmitted(true);
    } catch {
      setFormError('Unable to send your message. Please try again.');
    }
  };

  const resetContactForm = () => {
    setName('');
    setEmail('');
    setSubject('General Question');
    setMessage('');
    setFormError(null);
    setSubmitted(false);
  };

  return (
    <section className="relative bg-white py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_75%_60%_at_50%_0%,rgba(99,102,241,0.10),transparent_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Free Background Remover</span>
        </button>

        {/* ABOUT PAGE */}
        {route === '/about' && (
          <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-semibold text-indigo-600">About</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              About Free BG Remover
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Free BG Remover (freebgremover.in) is a browser-native AI background remover and transparent PNG maker built for creators, online sellers, students, and designers.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-slate-950">
                    Real In-Browser AI
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  We use client-side ONNX neural segmentation models compiled for WebAssembly so you can remove image backgrounds accurately without uploading photos to external cloud APIs.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center gap-2 text-indigo-600">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-slate-950">
                    Free & Open Access
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  No sign-up wall, credit limits, or watermarks. Upload JPG, JPEG, PNG, or WEBP images, preview white, black, or custom backgrounds, and download full-resolution transparent PNGs.
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-600">
                Ready to cut out an image or want to get in touch?
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Contact Us
                </button>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="rounded-lg bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:brightness-110 cursor-pointer"
                >
                  Open Background Remover
                </button>
              </div>
            </div>
          </article>
        )}

        {/* CONTACT PAGE */}
        {route === '/contact' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-indigo-600">Contact</p>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950">
                  Get in touch
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Have feedback on Free BG Remover, found a bug with a specific image format, or want to suggest a feature? Send us a message using the form.
                </p>

                <div className="mt-6 border-t border-slate-100 pt-5 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-900">Email Support</p>                      
                      <p className="text-xs text-slate-500">freebgremover.support@gmail.com</p>
                    </div>
                  </div>
                  
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                {submitted ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" aria-hidden="true" />
                    <h2 className="mt-3 font-display text-lg font-bold text-slate-950">
                      Message sent successfully
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
  Thank you, {name}. Your message has been sent to our support team.
</p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              
                      <button
                        type="button"
                        onClick={resetContactForm}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <h2 className="font-display text-xl font-bold text-slate-950">
                      Send a message
                    </h2>

                    {formError && (
                      <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                        {formError}
                      </p>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="page-contact-name" className="block text-xs font-semibold text-slate-700">
                          Name
                        </label>
                        <input
                          id="page-contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                        />
                      </div>

                      <div>
                        <label htmlFor="page-contact-email" className="block text-xs font-semibold text-slate-700">
                          Email
                        </label>
                        <input
                          id="page-contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@example.com"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="page-contact-subject" className="block text-xs font-semibold text-slate-700">
                        Topic
                      </label>
                      <select
                        id="page-contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                      >
                        <option value="General Question">General Question</option>
                        <option value="Bug Report">Bug Report</option>
                        <option value="Feature Request">Feature Request</option>
                        <option value="Privacy Inquiry">Privacy Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="page-contact-message" className="block text-xs font-semibold text-slate-700">
                        Message
                      </label>
                      <textarea
                        id="page-contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share your feedback or question..."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                      />
                    </div>

                    <div className="pt-1">
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:brightness-110 cursor-pointer sm:w-auto"
                      >
                        Send Message
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRIVACY POLICY PAGE */}
        {route === '/privacy-policy' && (
          <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-semibold text-indigo-600">Legal & Privacy</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-2 text-xs text-slate-500">
              Last updated: December 5, 2026 · Free BG Remover (freebgremover.in)
            </p>

            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  1. Image Processing in Your Browser
                </h2>
                <p className="mt-2">
                  The background removal feature is designed to process selected images locally in your browser, using a browser-based AI model. The website does not intentionally upload selected images to a Free BG Remover image-processing server. Images or page content you separately send through a contact message are handled differently. Please avoid submitting sensitive images or personal data through the contact form.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  2. Local AI Model & WebAssembly Caching
                </h2>
                <p className="mt-2">
                  For background removal, your browser may fetch AI model weights and WebAssembly runtime assets from third-party content delivery networks. These services can receive standard network information such as IP address and request details. Browsers may cache downloaded resources for faster later use. Processing speed depends on your device and network.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  3. No Accounts, Payments, or Personal Databases
                </h2>
                <p className="mt-2">
                  You do not need to create an account or provide payment information to use the background removal tool. The transparent PNG and coloured-background export features generate downloads in your browser. Messages submitted through the contact form are sent to a third-party form provider, as described below.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">4. Contact Form and Third-Party Services</h2>
                <p className="mt-2">If you choose to contact us using the website form, your name, email address, subject, and message are sent to FormSubmit (formsubmit.co) to deliver your request to our support mailbox. Do not include passwords or sensitive personal information. Delivery and retention of these messages may be governed by the form provider and email provider.</p>
              </section>
              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">5. Analytics, Cookies and Advertising</h2>
                <p className="mt-2">Cloudflare or other infrastructure providers may process limited technical information to deliver, secure, and measure website traffic. Browser caching and other storage may also be used for performance. If advertising or additional analytics services are enabled in the future, this policy and any required consent choices should be updated before deployment. This page does not claim that Google AdSense is already active.</p>
              </section>
              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">6. Your Questions</h2>
                <p className="mt-2">For privacy questions, use the Contact page or email freebgremover.support@gmail.com. We may update this notice as our services change.</p>
              </section>
              <section>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  7. Contact
                </h2>
                <p className="mt-2">
                  If you have questions about this Privacy Policy, you can reach us via our{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-800 cursor-pointer"
                  >
                    Contact page
                  </button>
                  .
                </p>
              </section>
            </div>
          </article>
        )}
                {/* TERMS OF USE PAGE */}
        {route === '/terms' && (
          <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-semibold text-indigo-600">Legal</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Terms of Use</h1>
            <p className="mt-2 text-xs text-slate-500">Last updated: December 5, 2026</p>
            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
              <section><h2 className="text-lg font-bold text-slate-950">1. Using the Tool</h2><p className="mt-2">Free BG Remover provides a browser-based background removal tool for personal and business projects. You are responsible for ensuring that you have permission to upload, process, and use images you select.</p></section>
              <section><h2 className="text-lg font-bold text-slate-950">2. Image Quality and Availability</h2><p className="mt-2">Results are automatically generated and may contain missing subject details, halos, or background fragments. Complex posters, glass objects and fine edges may need manual editing. We do not guarantee perfect output, uninterrupted availability, or compatibility with every device.</p></section>
              <section><h2 className="text-lg font-bold text-slate-950">3. Prohibited Use</h2><p className="mt-2">Do not use the service in violation of applicable law, others' intellectual property rights, or anyone's privacy. Do not try to disrupt or misuse the website.</p></section>
              <section><h2 className="text-lg font-bold text-slate-950">4. Third-Party Services</h2><p className="mt-2">Some website functions depend on external infrastructure, AI model assets, and the contact-form provider. See our Privacy Policy for information about how these services may handle data.</p></section>
              <section><h2 className="text-lg font-bold text-slate-950">5. Changes and Contact</h2><p className="mt-2">We may update the tool and these terms. For questions, contact freebgremover.support@gmail.com through our Contact page.</p></section>
            </div>
            <button type="button" onClick={() => onNavigate('/privacy-policy')} className="mt-8 text-sm font-semibold text-indigo-600 underline underline-offset-2">Read Privacy Policy</button>
          </article>
        )}

        {/* REMOVE BACKGROUND FROM IMAGE SEO PAGE */}
        {route === '/remove-background-from-image' && (
          <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-semibold text-indigo-600">
              Free Online Image Tool
            </p>

            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Remove Background from Image Online Free
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Want to remove the background from an image? Free BG Remover
              helps you create transparent PNG images online for free.
              Upload your photo, let the AI process it, and download your
              result in just a few steps.
            </p>

            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
              <section>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  How to Remove Background from an Image
                </h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                  <li>Open the Free BG Remover homepage.</li>
                  <li>Upload your JPG, JPEG, PNG, or WEBP image.</li>
                  <li>Wait while the AI processes your image.</li>
                  <li>Preview the result and download your transparent PNG.</li>
                </ol>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Remove Image Backgrounds for Different Uses
                </h2>
                <p className="mt-2">
                  A transparent background can make images easier to use
                  in product listings, social media designs, presentations,
                  profile pictures, and creative projects. You can use a
                  background-free image wherever a clean cutout is needed.
                </p>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Why Use Free BG Remover?
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>Free online background removal tool.</li>
                  <li>Supports JPG, JPEG, PNG, and WEBP images.</li>
                  <li>AI-powered image background removal.</li>
                  <li>Download your result as a transparent PNG.</li>
                  <li>No account registration required.</li>
                </ul>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-slate-950">Improve Difficult Cutouts</h2>
                <p className="mt-2">For the cleanest edges, try a clear photo with good lighting and visible separation between the subject and background. Posters with text, overlapping graphics, glass or fine hair may need manual correction.</p>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                  <li>Upload your photo and process it using Studio HD.</li>
                  <li>Check the cutout against transparent and white backgrounds to spot leftover fragments.</li>
                  <li>Use Manual Erase / Restore to remove unwanted particles or recover important details.</li>
                  <li>Save your edits, then download a transparent PNG or a solid-background version.</li>
                </ol>
                <p className="mt-3">If a subject has multiple separate objects or transparent surfaces, automatic cleanup may remove a wanted part. Use Restore carefully and check the finished download.</p>
              </section>
              <section>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Frequently Asked Questions
                </h2>

                <h3 className="mt-4 font-semibold text-slate-950">
                  Is this background remover free?
                </h3>
                <p className="mt-2">
                  Yes. You can use Free BG Remover online for free to remove
                  image backgrounds and download transparent PNG results.
                </p>

                <h3 className="mt-4 font-semibold text-slate-950">
                  Which image formats are supported?
                </h3>
                <p className="mt-2">
                  You can upload JPG, JPEG, PNG, and WEBP images.
                </p>

                <h3 className="mt-4 font-semibold text-slate-950">
                  How can I download a transparent image?
                </h3>
                <p className="mt-2">
                  Upload your image, wait for background removal to finish,
                  and use the download option to save the transparent PNG.
                </p>
              </section>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <button
                type="button"
                onClick={onNavigateHome}
                className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Remove Background Now
              </button>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
