import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaQuestionCircle, FaPhone, FaEnvelope, FaComments, FaClock, FaUserShield, FaLifeRing } from 'react-icons/fa';
import { Button } from '../components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';

const HelpPage = () => {
    const [activeTab, setActiveTab] = useState('faq');

    const faqs = [
        {
            question: "How do I book a room?",
            answer: "Browse available rooms, select your preferred listing, and click 'Request Booking'. The owner will review your request within 24 hours."
        },
        {
            question: "Is the security deposit refundable?",
            answer: "Yes, security deposits are typically refundable at the end of your stay, subject to the property's terms and conditions."
        },
        {
            question: "How can I cancel my booking?",
            answer: "You can cancel your booking through the 'My Bookings' section. Cancellation policies vary by provider, so please check specific listing details."
        },
        {
            question: "Are the listings verified?",
            answer: "We strive to verify all listings. Look for the 'Verified' badge on property cards for verified accommodations."
        },
        {
            question: "How do I contact customer support?",
            answer: "You can reach our support team through the contact form below, or email us at support@dormanddish.com"
        },
        {
            question: "Can I modify my profile after registration?",
            answer: "Yes, you can update your profile information at any time through the 'Profile' section in your account dashboard."
        }
    ];

    const supportCategories = [
        {
            icon: <FaQuestionCircle className="text-2xl" />,
            title: "General Questions",
            description: "Questions about our platform and services",
            count: "25+ topics"
        },
        {
            icon: <FaUserShield className="text-2xl" />,
            title: "Account & Profile",
            description: "Help with registration, login, and profile management",
            count: "15+ topics"
        },
        {
            icon: <FaLifeRing className="text-2xl" />,
            title: "Booking & Payments",
            description: "Assistance with reservations and payments",
            count: "20+ topics"
        },
        {
            icon: <FaClock className="text-2xl" />,
            title: "Technical Issues",
            description: "Troubleshooting and technical support",
            count: "10+ topics"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#FDF0D5] to-white">
            {/* Hero Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <h1 className="text-4xl sm:text-5xl font-bold text-[#0C3B2E] mb-6">
                            Help & <span className="text-[#6D9773]">Support</span>
                        </h1>
                        <p className="text-xl text-gray-700 max-w-2xl mx-auto mb-8">
                            We're here to help you find your perfect accommodation and make your experience smooth and enjoyable.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Quick Support Categories */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white/50">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Quick Help Topics</h2>
                        <p className="text-gray-600">Find answers to common questions quickly</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {supportCategories.map((category, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-[#6D9773]/20 text-center"
                            >
                                <div className="w-12 h-12 bg-[#6D9773]/10 rounded-lg flex items-center justify-center text-[#6D9773] mx-auto mb-4">
                                    {category.icon}
                                </div>
                                <h3 className="text-lg font-bold text-[#0C3B2E] mb-2">{category.title}</h3>
                                <p className="text-gray-600 text-sm mb-3">{category.description}</p>
                                <span className="text-xs text-[#6D9773] font-medium">{category.count}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Frequently Asked Questions</h2>
                        <p className="text-gray-600">Find answers to common questions about our platform</p>
                    </motion.div>

                    <div className="bg-white rounded-xl shadow-lg border border-[#6D9773]/20 overflow-hidden">
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`} className="border-b border-gray-100 last:border-b-0">
                                    <AccordionTrigger className="p-6 text-left hover:no-underline [&[data-state=open]>svg]:rotate-180">
                                        <span className="text-lg font-semibold text-[#0C3B2E]">{faq.question}</span>
                                    </AccordionTrigger>
                                    <AccordionContent className="p-6 pt-0 text-gray-700 leading-relaxed">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </section>

            {/* Contact Support Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#FDF0D5]/50">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Contact Support</h2>
                        <p className="text-gray-600">Need personalized help? Our support team is here for you</p>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Contact Methods */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20">
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-4 flex items-center">
                                    <FaComments className="mr-3 text-[#6D9773]" />
                                    Live Chat
                                </h3>
                                <p className="text-gray-600 mb-4">Chat with our support team instantly during business hours.</p>
                                <Button className="bg-[#6D9773] hover:bg-[#4A6F57] text-white">
                                    Start Chat Now
                                </Button>
                            </div>

                            <div className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20">
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-4 flex items-center">
                                    <FaEnvelope className="mr-3 text-[#6D9773]" />
                                    Email Support
                                </h3>
                                <p className="text-gray-600 mb-4">Send us an email and we'll respond within 24 hours.</p>
                                <div className="space-y-2">
                                    <p className="text-sm text-gray-600">General Inquiries:</p>
                                    <p className="font-medium text-[#6D9773]">support@dormanddish.com</p>
                                    <p className="text-sm text-gray-600">Emergency Support:</p>
                                    <p className="font-medium text-[#6D9773]">emergency@dormanddish.com</p>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20">
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-4 flex items-center">
                                    <FaPhone className="mr-3 text-[#6D9773]" />
                                    Phone Support
                                </h3>
                                <p className="text-gray-600 mb-4">Call us directly for urgent matters.</p>
                                <div className="space-y-2">
                                    <p className="font-medium text-[#6D9773]">+91 98765 43210</p>
                                    <p className="text-sm text-gray-600">Business Hours: 9 AM - 6 PM (IST)</p>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="bg-white rounded-xl p-8 shadow-lg border border-[#6D9773]/20">
                            <h3 className="text-2xl font-bold text-[#0C3B2E] mb-6">Send us a Message</h3>
                            <form className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] outline-none transition-colors"
                                            placeholder="Enter your first name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] outline-none transition-colors"
                                            placeholder="Enter your last name"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] outline-none transition-colors"
                                        placeholder="Enter your email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] outline-none transition-colors">
                                        <option>Select a topic</option>
                                        <option>Account Issue</option>
                                        <option>Booking Problem</option>
                                        <option>Payment Question</option>
                                        <option>Technical Support</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                                    <textarea
                                        rows="5"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] outline-none transition-colors resize-none"
                                        placeholder="Describe your issue or question in detail..."
                                    ></textarea>
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full bg-[#6D9773] hover:bg-[#4A6F57] text-white py-3 rounded-lg font-semibold"
                                >
                                    Send Message
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Support Hours */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#6D9773] to-[#4A6F57]">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="text-3xl font-bold text-white mb-4">Support Availability</h2>
                        <p className="text-xl text-white/90 mb-8">We're here to help you whenever you need us</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                            <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                                <FaClock className="text-3xl text-white mx-auto mb-3" />
                                <h3 className="text-lg font-semibold text-white mb-2">Business Hours</h3>
                                <p className="text-white/80">9:00 AM - 6:00 PM</p>
                                <p className="text-white/60 text-sm">Monday - Friday</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                                <FaEnvelope className="text-3xl text-white mx-auto mb-3" />
                                <h3 className="text-lg font-semibold text-white mb-2">Email Response</h3>
                                <p className="text-white/80">Within 24 Hours</p>
                                <p className="text-white/60 text-sm">Every day</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                                <FaComments className="text-3xl text-white mx-auto mb-3" />
                                <h3 className="text-lg font-semibold text-white mb-2">Live Chat</h3>
                                <p className="text-white/80">9:00 AM - 5:00 PM</p>
                                <p className="text-white/60 text-sm">Weekdays only</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default HelpPage;