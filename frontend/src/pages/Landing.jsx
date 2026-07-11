import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Shield, Star, Award, Heart, MessageSquare, Plus, ChevronDown, ChevronUp, Mail, Phone, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeFaq, setActiveFaq] = useState(null);
  
  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    // Fetch initial hospitals and doctors for display
    api.getHospitals().then(data => setHospitals(data.slice(0, 3))).catch(console.error);
    api.getDoctors().then(data => setDoctors(data.slice(0, 4))).catch(console.error);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (searchQuery) queryParams.append('search', searchQuery);
    if (locationQuery) queryParams.append('location', locationQuery);
    navigate(`/hospitals?${queryParams.toString()}`);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 3000);
  };

  const services = [
    { title: "Cardiology", desc: "Expert care for your heart and vascular system.", icon: "❤️" },
    { title: "Neurology", desc: "Comprehensive diagnosis and treatment for brain and nervous disorders.", icon: "🧠" },
    { title: "Pediatrics", desc: "Dedicated healthcare for newborns, children, and teens.", icon: "👶" },
    { title: "Gynaecology", desc: "Specialized women's health and obstetric services.", icon: "👩" },
    { title: "Dermatology", desc: "Advanced skincare treatments for all skin types.", icon: "✨" },
    { title: "General Medicine", desc: "Primary care, health evaluations, and preventative checkups.", icon: "🩺" }
  ];

  const testimonials = [
    { name: "Suresh Babu", role: "Patient", feedback: "CareSaaS made booking my bypass follow-up extremely simple. I was in and out of the clinic in 20 minutes with a digitally generated receipt.", rating: 5 },
    { name: "Priya Sharma", role: "Mother", feedback: "Finding a child pediatrician in Banjara Hills late at night was incredibly stressful. CareSaaS immediately showed me available emergency units.", rating: 5 },
    { name: "Kiran Kumar", role: "Chronic Patient", feedback: "The online consultations are a lifesaver. I can upload my previous reports and consult Dr. Sarah online seamlessly.", rating: 4.8 }
  ];

  const faqs = [
    { q: "How do I book an in-person consultation?", a: "Go to the Hospitals or Doctors search directory, select your doctor, choose an available date/time slot, specify the consultation type as 'In-Person', and hit confirm." },
    { q: "Can I upload previous medical scans and lab reports?", a: "Yes. During the appointment booking process, you will see a 'Previous Reports' drag-and-drop field where you can upload relevant documents for your doctor to review." },
    { q: "Are emergency hospital details available?", a: "Absolutely. CareSaaS marks active 24/7 emergency care facilities and ambulance contact coordinates on each hospital listing card." },
    { q: "How do I download my payment receipts?", a: "Simply log in to your patient dashboard, head to the 'Appointments' tab, and click the 'Download Receipt' button on any completed or upcoming consultation card." }
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50/50 via-white to-teal-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950/20 py-20 lg:py-28 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
              ⚡ Digital Health SaaS Platform
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {t('heroTitle')}
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              {t('heroSubtitle')}
            </p>

            {/* Search Box Widget */}
            <form onSubmit={handleSearch} className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 px-3 border-b sm:border-b-0 sm:border-r border-slate-100 dark:border-slate-700 pb-2 sm:pb-0">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-0 outline-none text-slate-800 dark:text-white placeholder-slate-400 text-sm focus:ring-0"
                />
              </div>
              <div className="flex items-center gap-2 px-3 pb-2 sm:pb-0">
                <MapPin className="h-5 w-5 text-teal-500" />
                <input
                  type="text"
                  placeholder="Location (e.g., Jubilee Hills)"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full bg-transparent border-0 outline-none text-slate-800 dark:text-white placeholder-slate-400 text-sm focus:ring-0"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-95 text-white font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-blue-500/20 text-sm"
              >
                {t('searchBtn')}
              </button>
            </form>

            <div className="flex items-center gap-6 pt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Shield className="h-4 w-4 text-emerald-500" /> ISO 27001 Certified</span>
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-400 fill-amber-400" /> 4.9 Rating (Practo Reviews)</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative lg:ml-6 hidden lg:block"
          >
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 opacity-20 blur-xl"></div>
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop"
              alt="Healthcare Team"
              className="rounded-3xl shadow-2xl relative border-4 border-white dark:border-slate-800 object-cover w-full h-[400px]"
            />
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('services')}</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">Explore high-quality medical treatments organized across specialized departments.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((s, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 text-left space-y-3 transition duration-200"
              >
                <div className="text-3xl">{s.icon}</div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hospitals */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950/40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('featuredHospitals')}</h2>
              <p className="text-slate-600 dark:text-slate-400">Top ranked healthcare institutions near your location.</p>
            </div>
            <Link
              to="/hospitals"
              className="text-blue-600 dark:text-teal-400 font-semibold text-sm hover:underline"
            >
              View All Hospitals →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {hospitals.map((h) => (
              <motion.div
                key={h.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-md flex flex-col justify-between"
              >
                <div className="relative">
                  <img src={h.image} alt={h.name} className="h-48 w-full object-cover" />
                  <div className="absolute top-4 right-4 bg-emerald-500 text-white font-bold text-xs px-2.5 py-1 rounded-full shadow">
                    Active Emergency
                  </div>
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{h.logo}</span>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1">{h.name}</h3>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-amber-500">
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                      <span>{h.rating} (Verified)</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{h.address}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex gap-2">
                    <Link
                      to={`/hospitals/${h.id}`}
                      className="flex-1 text-center py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                    >
                      {t('detailsBtn')}
                    </Link>
                    <Link
                      to={`/book?hospitalId=${h.id}`}
                      className="flex-1 text-center py-2.5 bg-blue-600 text-white font-semibold rounded-xl text-xs hover:bg-blue-700 transition"
                    >
                      {t('bookBtn')}
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Doctors */}
      <section className="py-20 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('topDoctors')}</h2>
              <p className="text-slate-600 dark:text-slate-400">Consult highly qualified and verified specialist doctors.</p>
            </div>
            <Link
              to="/doctors"
              className="text-blue-600 dark:text-teal-400 font-semibold text-sm hover:underline"
            >
              View All Doctors →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {doctors.map((d) => (
              <motion.div
                key={d.id}
                className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700 p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <img src={d.photo} alt={d.name} className="h-44 w-full object-cover rounded-xl object-top" />
                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">{d.name}</h3>
                    <p className="text-xs font-semibold text-blue-600 dark:text-teal-400">{d.specialization}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{d.qualification} • {d.experience}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2">
                    <span className="text-slate-500 dark:text-slate-400">Fee: <strong className="text-slate-800 dark:text-white">₹{d.consultationFee}</strong></span>
                    <span className="flex items-center gap-0.5 font-bold text-amber-500"><Star className="h-3 w-3 fill-amber-500" /> {d.rating}</span>
                  </div>
                </div>

                <Link
                  to={`/book?hospitalId=${d.hospitalId}&doctorId=${d.id}`}
                  className="w-full text-center py-2.5 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-semibold rounded-xl text-xs hover:opacity-95 transition"
                >
                  {t('bookBtn')}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950/40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('whyChooseUs')}</h2>
            <p className="text-slate-600 dark:text-slate-300">
              We aim to make healthcare seamless, accessible, and high-quality for everyone. Our platform integrates medical infrastructure to put power back in your hands.
            </p>

            <div className="space-y-4">
              {[
                { title: "24/7 Verified Emergency Availability", desc: "Instantly check which emergency trauma units have ready ventilators and active ICU beds.", icon: <Shield className="h-5 w-5 text-teal-600" /> },
                { title: "Top-Tier Medical Practitioners", desc: "Access specialist doctors vetted for experience, certification, and high success rates.", icon: <Award className="h-5 w-5 text-blue-600" /> },
                { title: "Digital Prescription & Medical Logs", desc: "No more paper trails. Download receipts, check prescription history, and view clinic checkups in one secure dashboard.", icon: <Heart className="h-5 w-5 text-emerald-600" /> }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm h-11 w-11 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 opacity-20 blur-xl"></div>
            <img
              src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop"
              alt="Medical Scanning"
              className="rounded-3xl shadow-xl border-4 border-white dark:border-slate-800 object-cover w-full h-[380px]"
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('testimonials')}</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">Hear experiences from patients who trust our network for daily healthcare needs.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col justify-between"
              >
                <p className="text-xs italic text-slate-600 dark:text-slate-300 leading-relaxed">"{t.feedback}"</p>
                <div className="mt-6 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-sm text-slate-900 dark:text-white">{t.name}</h5>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500 font-bold text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-500" /> {t.rating}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950/40 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('faqTitle')}</h2>
            <p className="text-slate-600 dark:text-slate-400">Have questions? We have compiled answers for common queries.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between font-bold text-slate-800 dark:text-white text-sm"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 border-t border-slate-50 dark:border-slate-700/50 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-3 gap-12">
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('contactTitle')}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Have questions about corporate partnerships or technical integrations? Reach out and our hospital relations team will contact you.
            </p>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-3">
                <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-lg"><Mail className="h-4 w-4 text-blue-600" /></div>
                <span>support@caresaas.org</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-lg"><Phone className="h-4 w-4 text-teal-600" /></div>
                <span>+91 40 2939 1234</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-lg"><Clock className="h-4 w-4 text-emerald-600" /></div>
                <span>Mon - Sat: 9:00 AM - 6:00 PM</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <form onSubmit={handleContactSubmit} className="bg-slate-50 dark:bg-slate-800/40 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl space-y-4 relative">
              {contactSubmitted && (
                <div className="absolute inset-0 bg-white/95 dark:bg-slate-800/95 flex flex-col items-center justify-center rounded-3xl z-10 animate-in fade-in duration-200">
                  <div className="bg-emerald-100 p-3 rounded-full text-emerald-600 text-2xl mb-2">✓</div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Message Sent!</h4>
                  <p className="text-xs text-slate-500 mt-1">Our executive will get back to you shortly.</p>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Message</label>
                <textarea
                  required
                  rows={4}
                  placeholder="How can we help you?"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg transition duration-200 text-sm"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-to-tr from-blue-600 to-teal-500 p-2 rounded-xl text-white">
              <Plus className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              CareSaaS
            </span>
          </div>
          <div className="flex gap-6 text-xs font-semibold">
            <Link to="/hospitals" className="hover:text-white">Search Hospitals</Link>
            <Link to="/doctors" className="hover:text-white">Search Doctors</Link>
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
          <div className="text-xs text-slate-500">{t('footerText')}</div>
        </div>
      </footer>
    </div>
  );
}
