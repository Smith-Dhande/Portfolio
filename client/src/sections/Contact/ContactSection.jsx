import React, { useState } from 'react';
import { Mail, Phone, Linkedin, Github, Send, CheckCircle, Sparkles, MapPin } from 'lucide-react';

export const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Please provide your name';
    if (!formData.email.trim()) {
      errs.email = 'Please provide an email address';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim()) errs.message = 'Please provide a message';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('submitting');
    // Prepare mailto fallback or simulated direct send
    setTimeout(() => {
      setStatus('success');
      // Construct mailto link so user can send immediately through their email client
      const subjectEncoded = encodeURIComponent(formData.subject || `Portfolio Collaboration Enquiry from ${formData.name}`);
      const bodyEncoded = encodeURIComponent(`Hello Sumit,\n\n${formData.message}\n\nBest regards,\n${formData.name} (${formData.email})`);
      window.location.href = `mailto:smithdhande@gmail.com?subject=${subjectEncoded}&body=${bodyEncoded}`;
    }, 600);
  };

  return (
    <section id="contact" className="py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border/80">
      {/* Main Closing Headline */}
      <div className="pb-12 mb-12 border-b border-border/80">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-4">
          <Mail size={13} />
          <span>06 // Let's Connect</span>
        </div>
        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-editorial-headline font-normal text-text max-w-3xl leading-[1.08]">
          Have a project in mind? <span className="text-accent-blue">Let's build it right.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Direct Contacts & Channels (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <p className="text-base text-text-secondary font-sans leading-relaxed">
            I am always interested in discussing new full-stack development contracts, engineering roles, freelance software design, and creative tech collaborations.
          </p>

          {/* Direct Info List */}
          <div className="space-y-4 pt-2">
            <a
              href="mailto:smithdhande@gmail.com"
              className="p-5 rounded-2xl bg-bg-secondary/90 dark:bg-bg-secondary/60 border border-border hover:border-accent-blue/50 transition-all duration-300 flex items-center justify-between group shadow-sm shadow-black/[0.03] dark:shadow-none"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-accent-blue/10 border border-accent-blue/30 text-accent-blue">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">Email</div>
                  <div className="text-sm sm:text-base font-semibold text-text group-hover:text-text-secondary transition-colors">
                    smithdhande@gmail.com
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono text-text-secondary group-hover:translate-x-1 transition-transform">→</span>
            </a>

            <a
              href="tel:+919823435583"
              className="p-5 rounded-2xl bg-bg-secondary/90 dark:bg-bg-secondary/60 border border-border hover:border-accent-blue/50 transition-all duration-300 flex items-center justify-between group shadow-sm shadow-black/[0.03] dark:shadow-none"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-accent-blue/10 border border-accent-blue/30 text-accent-blue">
                  <Phone size={18} />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">Direct Phone</div>
                  <div className="text-sm sm:text-base font-semibold text-text group-hover:text-text-secondary transition-colors">
                    +91 9823435583
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono text-text-secondary group-hover:translate-x-1 transition-transform">→</span>
            </a>

            <div className="p-5 rounded-2xl bg-bg-secondary/90 dark:bg-bg-secondary/60 border border-border flex items-center gap-3.5 shadow-sm shadow-black/[0.03] dark:shadow-none">
              <div className="p-2.5 rounded-xl bg-accent-blue/10 border border-accent-blue/30 text-accent-blue">
                <MapPin size={18} />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">Location</div>
                <div className="text-sm font-semibold text-text">
                  Amravati, Maharashtra, India
                </div>
              </div>
            </div>
          </div>

          {/* Social Links Matrix */}
          <div className="pt-4 flex items-center gap-3">
            <a
              href="https://github.com/Smith-Dhande"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-xl bg-bg-secondary border border-border text-text font-mono text-xs flex items-center justify-center gap-2 hover:border-accent-blue transition-colors"
            >
              <Github size={15} />
              <span>GitHub</span>
            </a>
            <a
              href="https://linkedin.com/in/sumit-dhande"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-xl bg-bg-secondary border border-border text-text font-mono text-xs flex items-center justify-center gap-2 hover:border-accent-blue transition-colors"
            >
              <Linkedin size={15} />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

        {/* Right Column: Contact & Enquiry Form (7 Cols) */}
        <div className="lg:col-span-7 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/40 border border-border p-8 sm:p-10 backdrop-blur-sm shadow-sm shadow-black/[0.04] dark:shadow-none">
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-border/60">
            <h3 className="text-xl font-editorial-impact tracking-wider uppercase text-text">
              Direct Collaboration Enquiry
            </h3>
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-500 animate-pulse" />
              Replies within 24h
            </span>
          </div>

          {status === 'success' ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 dark:bg-emerald-500/10 border border-emerald-600/35 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle size={28} />
              </div>
              <h4 className="text-2xl font-editorial-headline text-text">Thank You!</h4>
              <p className="text-sm text-text-secondary font-sans max-w-md">
                Your message is prepared. If your email client didn't launch automatically, please email me directly at <a href="mailto:smithdhande@gmail.com" className="text-accent-blue underline hover:text-accent-blue-hover transition-colors">smithdhande@gmail.com</a>.
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-4 px-6 py-2 rounded-full bg-accent-blue text-white text-xs font-mono font-semibold hover:bg-accent-blue-hover active:scale-[0.97] transition-all duration-200 shadow-md shadow-accent-blue-glow"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-xs font-mono uppercase tracking-wider text-text-secondary mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Jane Doe"
                    className={`w-full px-4 py-3 rounded-xl bg-bg border ${
                      errors.name ? 'border-red-500' : 'border-border'
                    } text-text placeholder:text-text-muted text-sm focus:outline-none focus:border-accent-blue transition-colors`}
                  />
                  {errors.name && <p className="text-[11px] font-mono text-red-600 dark:text-red-400 mt-1">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-text-secondary mb-2">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. jane@company.com"
                    className={`w-full px-4 py-3 rounded-xl bg-bg border ${
                      errors.email ? 'border-red-500' : 'border-border'
                    } text-text placeholder:text-text-muted text-sm focus:outline-none focus:border-accent-blue transition-colors`}
                  />
                  {errors.email && <p className="text-[11px] font-mono text-red-600 dark:text-red-400 mt-1">{errors.email}</p>}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="subject" className="block text-xs font-mono uppercase tracking-wider text-text-secondary mb-2">
                  Subject / Project Scope
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="e.g. Full-Stack E-Commerce Project or Engineering Role"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-text placeholder:text-text-muted text-sm focus:outline-none focus:border-accent-blue transition-colors"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className="block text-xs font-mono uppercase tracking-wider text-text-secondary mb-2">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project, timeline, deliverables, or team requirements..."
                  className={`w-full px-4 py-3 rounded-xl bg-bg border ${
                    errors.message ? 'border-red-500' : 'border-border'
                  } text-text placeholder:text-text-muted text-sm focus:outline-none focus:border-accent-blue transition-colors resize-none`}
                />
                {errors.message && <p className="text-[11px] font-mono text-red-600 dark:text-red-400 mt-1">{errors.message}</p>}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full py-3.5 rounded-xl bg-accent-blue text-white font-mono text-xs font-semibold tracking-wider uppercase hover:bg-accent-blue-hover active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50 shadow-md shadow-accent-blue-glow"
              >
                <span>{status === 'submitting' ? 'Preparing Email...' : 'Send Enquiry Message'}</span>
                <Send size={14} className="group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
