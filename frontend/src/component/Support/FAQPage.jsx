import { useState } from 'react';
import { ChevronDown, HelpCircle, CreditCard, RotateCcw, CheckCircle2, User } from 'lucide-react';

const FAQPage = () => {
  const [activeCategory, setActiveCategory] = useState('general');
  const [activeFAQ, setActiveFAQ] = useState(null);

  const categories = {
    general: {
      title: 'General',
      icon: HelpCircle,
      faqs: [
        {
          id: 1,
          question: 'What is DreamVentz?',
          answer: 'DreamVentz is a comprehensive event planning platform that helps you plan, organize, and execute your perfect wedding or event. We connect you with verified vendors, venues, and services all in one place.',
        },
        {
          id: 2,
          question: 'How do I get started?',
          answer: 'Simply sign up for a free account, answer a few questions about your event, and our platform will recommend vendors and venues tailored to your needs and budget.',
        },
        {
          id: 3,
          question: 'Is DreamVentz free to use?',
          answer: 'Yes! Creating an account and browsing vendors and venues is completely free. You only pay when you book services through our platform.',
        },
        {
          id: 4,
          question: 'Can I use DreamVentz for events other than weddings?',
          answer: 'Absolutely! While we specialize in weddings, our platform supports various events including corporate events, birthdays, anniversaries, and other celebrations.',
        },
      ],
    },
    booking: {
      title: 'Booking',
      icon: CreditCard,
      faqs: [
        {
          id: 5,
          question: 'How do I book a venue or vendor?',
          answer: 'Browse our listings, compare options, and click "Book Now" on your preferred vendor or venue. You can then proceed with payment and finalize the booking.',
        },
        {
          id: 6,
          question: 'What payment methods do you accept?',
          answer: 'We accept credit cards, debit cards, digital wallets, and bank transfers through our secure Razorpay integration. All payments are encrypted and safe.',
        },
        {
          id: 7,
          question: 'Do you offer partial payment options?',
          answer: 'Yes! Many vendors offer partial payment options. You can pay a deposit upfront and the remaining amount later. Check the vendor details for their specific payment terms.',
        },
        {
          id: 8,
          question: 'Is my payment information secure?',
          answer: 'Absolutely. We use industry-standard encryption and Razorpay\'s secure payment gateway. Your financial information is never stored on our servers.',
        },
      ],
    },
    cancellation: {
      title: 'Cancellation',
      icon: RotateCcw,
      faqs: [
        {
          id: 9,
          question: 'What is your cancellation policy?',
          answer: 'Cancellation policies vary by vendor. Most vendors allow free cancellations up to 30 days before the event. Check your booking confirmation for specific terms.',
        },
        {
          id: 10,
          question: 'How long does a refund take?',
          answer: 'Refunds typically process within 5-7 business days after cancellation approval. You\'ll receive a confirmation email with the refund status.',
        },
        {
          id: 11,
          question: 'Can I modify my booking?',
          answer: 'Yes! You can modify most bookings through your dashboard. For major changes, contact the vendor directly or reach out to our support team.',
        },
        {
          id: 12,
          question: 'What if I need to postpone my event?',
          answer: 'Most vendors offer postponement options. Contact us or your vendor directly to discuss options. Some may charge rescheduling fees depending on their policy.',
        },
      ],
    },
    vendor: {
      title: 'Vendors',
      icon: CheckCircle2,
      faqs: [
        {
          id: 13,
          question: 'How are vendors verified on DreamVentz?',
          answer: 'All vendors go through a thorough verification process including license checks, reviews, and quality assessments. Look for our "Verified" badge on vendor profiles.',
        },
        {
          id: 14,
          question: 'Can I contact vendors directly?',
          answer: 'Yes! You can message vendors directly through our platform. Click "Contact Vendor" on their profile to send inquiries or requests.',
        },
        {
          id: 15,
          question: 'How do reviews work?',
          answer: 'After your event, you can leave a review for vendors you booked. Reviews help other users make informed decisions. Only verified bookings can leave reviews.',
        },
        {
          id: 16,
          question: 'What if I\'m not satisfied with a vendor?',
          answer: 'Contact our support team immediately. We\'ll work with you and the vendor to resolve issues. If needed, we can help with dispute resolution.',
        },
      ],
    },
    account: {
      title: 'Account',
      icon: User,
      faqs: [
        {
          id: 17,
          question: 'How do I update my profile information?',
          answer: 'Go to your account settings and click "Edit Profile". You can update your name, email, phone number, and other personal information.',
        },
        {
          id: 18,
          question: 'How do I reset my password?',
          answer: 'Click "Forgot Password" on the login page, enter your email, and follow the instructions sent to your inbox. You\'ll be able to create a new password.',
        },
        {
          id: 19,
          question: 'Can I delete my account?',
          answer: 'Yes. Go to account settings and select "Delete Account". Note that this action is permanent and will delete all your data.',
        },
        {
          id: 20,
          question: 'Is my data private?',
          answer: 'Your privacy is important to us. We follow strict data protection policies and never share your information with third parties without consent.',
        },
      ],
    },
  };

  const toggleFAQ = (id) => {
    setActiveFAQ(activeFAQ === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 md:py-16">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 md:mb-16">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Find comprehensive answers to common questions about DreamVentz.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 md:gap-3 justify-center mb-8 md:mb-12">
          {Object.entries(categories).map(([key, category]) => {
            const IconComponent = category.icon;
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveCategory(key);
                  setActiveFAQ(null);
                }}
                className={`px-4 py-2 md:px-6 md:py-3 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${activeCategory === key
                    ? 'bg-[#0B71B9] text-white shadow-lg'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-[#0B71B9] hover:text-[#0B71B9]'
                  }`}
              >
                <IconComponent size={18} />
                {category.title}
              </button>
            );
          })}
        </div>

        {/* FAQ Items */}
        <div className="space-y-4 mb-12 md:mb-16">
          {categories[activeCategory].faqs.map((faq) => (
            <div
              key={faq.id}
              className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <button
                onClick={() => toggleFAQ(faq.id)}
                className="w-full px-4 py-4 md:px-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="text-base md:text-lg font-semibold text-gray-800 text-left pr-4">
                  {faq.question}
                </span>
                <ChevronDown
                  size={24}
                  className={`text-[#0B71B9] transition-transform duration-300 flex-shrink-0 ${activeFAQ === faq.id ? 'rotate-180' : ''
                    }`}
                />
              </button>
              {activeFAQ === faq.id && (
                <div className="px-4 py-4 md:px-6 bg-gray-50 border-t border-gray-200">
                  <p className="text-gray-700 leading-relaxed text-sm md:text-base">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact Support CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 md:p-12 text-white text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Didn't find your answer?</h2>
          <p className="text-blue-100 mb-6 md:mb-8 text-base md:text-lg">
            Our dedicated support team is available 24/7 to assist you.
          </p>
          <a
            href="/support"
            className="inline-block bg-white text-[#0B71B9] font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors shadow-lg text-sm md:text-base"
          >
            Contact Our Support Team
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;