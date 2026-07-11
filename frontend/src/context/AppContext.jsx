import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const translations = {
  en: {
    home: "Home",
    hospitals: "Hospitals",
    doctors: "Doctors",
    services: "Services",
    about: "About Us",
    contact: "Contact",
    login: "Login",
    register: "Register",
    dashboard: "Dashboard",
    profile: "Profile",
    logout: "Logout",
    appointments: "Appointments",
    prescriptions: "Prescriptions",
    notifications: "Notifications",
    heroTitle: "Premium Healthcare, Simplified",
    heroSubtitle: "Book physical or online consultations with top-rated doctors and modern hospitals in clicks.",
    searchPlaceholder: "Search hospitals or specialties...",
    searchBtn: "Search",
    whyChooseUs: "Why Choose Us?",
    whySubtitle: "We connect you to premium, certified healthcare institutions.",
    featuredHospitals: "Featured Hospitals",
    topDoctors: "Top Medical Specialists",
    consultationFee: "Consultation Fee",
    experience: "Experience",
    rating: "Rating",
    emergency: "Emergency 24/7",
    ambulance: "Ambulance Facility",
    bookBtn: "Book Appointment",
    detailsBtn: "View Details",
    testimonials: "What Patients Say",
    faqTitle: "Frequently Asked Questions",
    contactTitle: "Get in Touch",
    footerText: "CareSaaS © 2026. Premium Healthcare SaaS Platform.",
    upcomingAppts: "Upcoming Appointments",
    previousAppts: "Previous Consultations",
    medicalHistory: "Medical History",
    favDoctors: "Favorite Doctors",
    nearbyHospitals: "Nearby Facilities",
    online: "Online Consultation",
    offline: "In-Person Visit",
    status: "Status",
    cancelBtn: "Cancel",
    rescheduleBtn: "Reschedule",
    downloadReceipt: "Download Receipt",
    noAppts: "No appointments found.",
    noPrescriptions: "No prescriptions found.",
    noHistory: "No medical history recorded."
  },
  te: {
    home: "హోమ్",
    hospitals: "ఆసుపత్రులు",
    doctors: "వైద్యులు",
    services: "సేవలు",
    about: "గురించి",
    contact: "సంప్రదించండి",
    login: "లాగిన్",
    register: "నమోదు చేయండి",
    dashboard: "డ్యాష్‌బోర్డ్",
    profile: "ప్రొఫైల్",
    logout: "లాగ్అవుట్",
    appointments: "అపాయింట్‌మెంట్లు",
    prescriptions: "ప్రిస్క్రిప్షన్లు",
    notifications: "నోటిఫికేషన్లు",
    heroTitle: "ఉత్తమ వైద్య సేవలు, ఇప్పుడు సులభంగా",
    heroSubtitle: "టాప్ రేటెడ్ వైద్యులు మరియు ఆధునిక ఆసుపత్రులతో సంప్రదింపులను సులభంగా బుక్ చేసుకోండి.",
    searchPlaceholder: "ఆసుపత్రులు లేదా స్పెషాలిటీలను వెతకండి...",
    searchBtn: "వెతకండి",
    whyChooseUs: "మమ్మల్ని ఎందుకు ఎంచుకోవాలి?",
    whySubtitle: "మేము మిమ్మల్ని ధృవీకరించబడిన వైద్య సంస్థలతో అనుసంధానిస్తాము.",
    featuredHospitals: "ప్రముఖ ఆసుపత్రులు",
    topDoctors: "టాప్ వైద్య నిపుణులు",
    consultationFee: "సంప్రదింపు రుసుము",
    experience: "అనుభవం",
    rating: "రేటింగ్",
    emergency: "అత్యవసర సేవలు 24/7",
    ambulance: "అంబులెన్స్ సదుపాయం",
    bookBtn: "బుక్ చేయండి",
    detailsBtn: "వివరాలు",
    testimonials: "రోగుల అభిప్రాయాలు",
    faqTitle: "తరచుగా అడిగే ప్రశ్నలు",
    contactTitle: "మమ్మల్ని సంప్రదించండి",
    footerText: "కేర్-SaaS © 2026. ప్రీమియం హెల్త్‌కేర్ ప్లాట్‌ఫాం.",
    upcomingAppts: "రాబోయే అపాయింట్‌మెంట్లు",
    previousAppts: "గత సంప్రదింపులు",
    medicalHistory: "వైద్య చరిత్ర",
    favDoctors: "ఇష్టమైన వైద్యులు",
    nearbyHospitals: "దగ్గరలోని ఆసుపత్రులు",
    online: "ఆన్‌లైన్ సంప్రదింపు",
    offline: "నేరుగా సంప్రదింపు",
    status: "స్థితి",
    cancelBtn: "రద్దు చేయి",
    rescheduleBtn: "రీషెడ్యూల్",
    downloadReceipt: "రశీదు డౌన్‌లోడ్",
    noAppts: "అపాయింట్‌మెంట్లు లేవు.",
    noPrescriptions: "ప్రిస్క్రిప్షన్లు లేవు.",
    noHistory: "వైద్య చరిత్ర నమోదు కాలేదు."
  },
  hi: {
    home: "होम",
    hospitals: "अस्पताल",
    doctors: "डॉक्टर",
    services: "सेवाएं",
    about: "हमारे बारे में",
    contact: "संपर्क",
    login: "लॉगिन",
    register: "पंजीकरण",
    dashboard: "डैशबोर्ड",
    profile: "प्रोफ़ाइल",
    logout: "लॉगआउट",
    appointments: "अपॉइंटमेंट",
    prescriptions: "नुस्खे",
    notifications: "अधिसूचनाएं",
    heroTitle: "प्रीमियम स्वास्थ्य सेवाएं, अब आसान",
    heroSubtitle: "शीर्ष रेटेड डॉक्टरों और आधुनिक अस्पतालों के साथ परामर्श तुरंत बुक करें।",
    searchPlaceholder: "अस्पताल या विशेषता खोजें...",
    searchBtn: "खोजें",
    whyChooseUs: "हमें क्यों चुनें?",
    whySubtitle: "हम आपको सर्वोत्तम प्रमाणित स्वास्थ्य संस्थानों से जोड़ते हैं।",
    featuredHospitals: "प्रमुख अस्पताल",
    topDoctors: "शीर्ष चिकित्सा विशेषज्ञ",
    consultationFee: "परामर्श शुल्क",
    experience: "अनुभव",
    rating: "रेटिंग",
    emergency: "आपातकालीन 24/7",
    ambulance: "एम्बुलेंस सुविधा",
    bookBtn: "अपॉइंटमेंट बुक करें",
    detailsBtn: "विवरण देखें",
    testimonials: "मरीजों की समीक्षाएं",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
    contactTitle: "संपर्क करें",
    footerText: "केयर-SaaS © 2026. प्रीमियम स्वास्थ्य सेवा मंच।",
    upcomingAppts: "आगामी अपॉइंटमेंट",
    previousAppts: "पिछले परामर्श",
    medicalHistory: "चिकित्सा इतिहास",
    favDoctors: "पसंदीदा डॉक्टर",
    nearbyHospitals: "आस-पास के अस्पताल",
    online: "ऑनलाइन परामर्श",
    offline: "व्यक्तिगत परामर्श",
    status: "स्थिति",
    cancelBtn: "रद्द करें",
    rescheduleBtn: "पुनर्निर्धारित करें",
    downloadReceipt: "रसीद डाउनलोड करें",
    noAppts: "कोई अपॉइंटमेंट नहीं मिला।",
    noPrescriptions: "कोई नुस्खा नहीं मिला।",
    noHistory: "कोई चिकित्सा इतिहास दर्ज नहीं है।"
  }
};

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [user, setUser] = useState(() => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  });
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const t = (key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  const loginUser = (userData) => {
    setUser(userData);
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AppContext.Provider value={{
      lang,
      setLang,
      theme,
      toggleTheme,
      user,
      loginUser,
      logoutUser,
      t,
      notificationCount,
      setNotificationCount
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
