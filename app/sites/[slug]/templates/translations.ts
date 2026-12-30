export type LangCode = 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'gu';

export const LANG_NAMES: Record<LangCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
};

type Translations = {
  contactUs:        string;
  callNow:          string;
  whatsappUs:       string;
  bookNow:          string;
  bookAppointment:  string;
  orderNow:         string;
  enquire:          string;
  getQuote:         string;
  viewAll:          string;
  ourProducts:      string;
  ourServices:      string;
  ourCourses:       string;
  properties:       string;
  aboutUs:          string;
  ourStory:         string;
  gallery:          string;
  testimonials:     string;
  openingHours:     string;
  findUs:           string;
  getInTouch:       string;
  learnMore:        string;
  visitUs:          string;
  ourWork:          string;
  trustedBy:        string;
};

export const T: Record<LangCode, Translations> = {
  en: {
    contactUs:       'Contact Us',
    callNow:         'Call Now',
    whatsappUs:      'WhatsApp Us',
    bookNow:         'Book Now',
    bookAppointment: 'Book Appointment',
    orderNow:        'Order Now',
    enquire:         'Enquire',
    getQuote:        'Get Free Quote',
    viewAll:         'View All',
    ourProducts:     'Our Products',
    ourServices:     'Our Services',
    ourCourses:      'Our Courses',
    properties:      'Properties',
    aboutUs:         'About Us',
    ourStory:        'Our Story',
    gallery:         'Gallery',
    testimonials:    'What Our Customers Say',
    openingHours:    'Opening Hours',
    findUs:          'Find Us',
    getInTouch:      'Get in Touch',
    learnMore:       'Learn More',
    visitUs:         'Visit Us',
    ourWork:         'Our Work',
    trustedBy:       'Trusted by Customers',
  },
  hi: {
    contactUs:       'संपर्क करें',
    callNow:         'अभी कॉल करें',
    whatsappUs:      'WhatsApp करें',
    bookNow:         'अभी बुक करें',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    orderNow:        'अभी ऑर्डर करें',
    enquire:         'पूछताछ करें',
    getQuote:        'मुफ़्त कोटेशन पाएं',
    viewAll:         'सभी देखें',
    ourProducts:     'हमारे उत्पाद',
    ourServices:     'हमारी सेवाएं',
    ourCourses:      'हमारे कोर्स',
    properties:      'संपत्तियां',
    aboutUs:         'हमारे बारे में',
    ourStory:        'हमारी कहानी',
    gallery:         'गैलरी',
    testimonials:    'ग्राहकों की राय',
    openingHours:    'खुलने का समय',
    findUs:          'हमें खोजें',
    getInTouch:      'हमसे बात करें',
    learnMore:       'और जानें',
    visitUs:         'हमारे पास आएं',
    ourWork:         'हमारे काम',
    trustedBy:       'ग्राहकों का विश्वास',
  },
  ta: {
    contactUs:       'தொடர்பு கொள்ளுங்கள்',
    callNow:         'இப்போது அழைக்கவும்',
    whatsappUs:      'வாட்ஸ்அப் செய்யுங்கள்',
    bookNow:         'இப்போது புக் செய்யுங்கள்',
    bookAppointment: 'சந்திப்பு பதிவு செய்யுங்கள்',
    orderNow:        'இப்போது ஆர்டர் செய்யுங்கள்',
    enquire:         'விசாரிக்கவும்',
    getQuote:        'இலவச மேற்கோள் பெறுங்கள்',
    viewAll:         'அனைத்தும் காண்க',
    ourProducts:     'எங்கள் தயாரிப்புகள்',
    ourServices:     'எங்கள் சேவைகள்',
    ourCourses:      'எங்கள் படிப்புகள்',
    properties:      'சொத்துகள்',
    aboutUs:         'எங்களை பற்றி',
    ourStory:        'எங்கள் கதை',
    gallery:         'படக்காட்சி',
    testimonials:    'வாடிக்கையாளர்களின் கருத்து',
    openingHours:    'திறக்கும் நேரம்',
    findUs:          'எங்களை கண்டுபிடி',
    getInTouch:      'தொடர்பில் இருங்கள்',
    learnMore:       'மேலும் அறிய',
    visitUs:         'வருகை தாருங்கள்',
    ourWork:         'எங்கள் படைப்புகள்',
    trustedBy:       'வாடிக்கையாளர்களின் நம்பிக்கை',
  },
  te: {
    contactUs:       'సంప్రదించండి',
    callNow:         'ఇప్పుడే కాల్ చేయండి',
    whatsappUs:      'వాట్సాప్ చేయండి',
    bookNow:         'ఇప్పుడే బుక్ చేయండి',
    bookAppointment: 'అపాయింట్మెంట్ బుక్ చేయండి',
    orderNow:        'ఇప్పుడే ఆర్డర్ చేయండి',
    enquire:         'విచారించండి',
    getQuote:        'ఉచిత కోట్ పొందండి',
    viewAll:         'అన్నీ చూడండి',
    ourProducts:     'మా ఉత్పత్తులు',
    ourServices:     'మా సేవలు',
    ourCourses:      'మా కోర్సులు',
    properties:      'ఆస్తులు',
    aboutUs:         'మా గురించి',
    ourStory:        'మా కథ',
    gallery:         'గ్యాలరీ',
    testimonials:    'మా కస్టమర్ల అభిప్రాయాలు',
    openingHours:    'తెరవు సమయాలు',
    findUs:          'మాను కనుగొనండి',
    getInTouch:      'సంప్రదించండి',
    learnMore:       'మరింత తెలుసుకోండి',
    visitUs:         'సందర్శించండి',
    ourWork:         'మా పని',
    trustedBy:       'కస్టమర్ల విశ్వాసం',
  },
  mr: {
    contactUs:       'संपर्क करा',
    callNow:         'आत्ताच कॉल करा',
    whatsappUs:      'WhatsApp करा',
    bookNow:         'आत्ताच बुक करा',
    bookAppointment: 'अपॉइंटमेंट बुक करा',
    orderNow:        'आत्ता ऑर्डर करा',
    enquire:         'चौकशी करा',
    getQuote:        'मोफत कोटेशन मिळवा',
    viewAll:         'सर्व पहा',
    ourProducts:     'आमची उत्पादने',
    ourServices:     'आमच्या सेवा',
    ourCourses:      'आमचे कोर्सेस',
    properties:      'मालमत्ता',
    aboutUs:         'आमच्याबद्दल',
    ourStory:        'आमची कथा',
    gallery:         'गॅलरी',
    testimonials:    'ग्राहकांचे मत',
    openingHours:    'उघडण्याची वेळ',
    findUs:          'आम्हाला शोधा',
    getInTouch:      'संपर्कात राहा',
    learnMore:       'अधिक जाणून घ्या',
    visitUs:         'भेट द्या',
    ourWork:         'आमचे काम',
    trustedBy:       'ग्राहकांचा विश्वास',
  },
  gu: {
    contactUs:       'સંપર્ક કરો',
    callNow:         'હવે કૉલ કરો',
    whatsappUs:      'WhatsApp કરો',
    bookNow:         'હવે બૂક કરો',
    bookAppointment: 'એપોઇન્ટમેન્ટ બૂક કરો',
    orderNow:        'હવે ઓર્ડર કરો',
    enquire:         'પૂछपरछ કરો',
    getQuote:        'ફ્રી ક્વોટ મેળવો',
    viewAll:         'બધું જુઓ',
    ourProducts:     'અમારી પ્રોડક્ટ્સ',
    ourServices:     'અમારી સેવાઓ',
    ourCourses:      'અમારા કોર્સ',
    properties:      'સ્થાવર મિલ્કત',
    aboutUs:         'અમારા વિશે',
    ourStory:        'અમારી વાર્તા',
    gallery:         'ગૅલેરી',
    testimonials:    'ગ્રાહકોના અભિપ્રાય',
    openingHours:    'ખૂલવાનો સમય',
    findUs:          'અમને શોધો',
    getInTouch:      'સંપર્કમાં રહો',
    learnMore:       'વધુ જાણો',
    visitUs:         'મુલાકાત કરો',
    ourWork:         'અમારું કામ',
    trustedBy:       'ગ્રાહકોનો વિશ્વાસ',
  },
};

export function getT(lang: string): Translations {
  return T[(lang as LangCode) in T ? (lang as LangCode) : 'en'];
}
